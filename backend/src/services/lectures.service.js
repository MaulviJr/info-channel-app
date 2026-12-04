import { z } from "zod";
import { ApiError } from "../utils/ApiError.js";
import {pool} from "../db/pool.js";
import { verifyEnrollment } from "../repositories/enrollment.repository.js";
import { findModuleById } from "../repositories/modules.repository.js";
import { assertCourseOwnerOrAdmin } from "./courseAccess.service.js";
// Assuming you have an upload helper like this in your cloudinary.js
import { uploadVideo } from "../utils/cloudinary.js"; 
import {
    findLecturesByModuleId,
    findLectureForAccessById,
    insertLecture,
    updateLectureById,
    reorderLecturesInDb,
    deleteLectureAndShift
} from "../repositories/lectures.repository.js";

// --- Validation Schemas ---
// We use z.coerce.boolean() because form-data often sends booleans as strings ("true"/"false")
const lectureBaseSchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(255),
    isPreview: z.coerce.boolean().default(false),
    videoUrl: z.string().url().optional().nullable(),
    durationSec: z.coerce.number().int().min(0).default(0)
});

const createLectureSchema = lectureBaseSchema.extend({
    courseId: z.string().uuid("Invalid course ID"),
    moduleId: z.string().uuid("Invalid module ID"),
    // position: z.coerce.number().int().min(1, "Position must be a positive integer"),
});

const updateLectureSchema = lectureBaseSchema.partial();

class LectureService {
    
    async getLecturesByModule(moduleId) {
        if (!z.string().uuid().safeParse(moduleId).success) {
            throw new ApiError(400, "Invalid module ID");
        }
        
        const client = await pool.connect();
        try {
            const { rows } = await findLecturesByModuleId(client, moduleId);
            return rows;
        } finally {
            client.release();
        }
    }

    async getLectureById(lectureId, user) {
        if (!user?.id) {
            throw new ApiError(401, "Unauthorized");
        }

        const client = await pool.connect();
        try {
            const { rows } = await findLectureForAccessById(client, lectureId);
            if (rows.length === 0) throw new ApiError(404, "Lecture not found");

            const lecture = rows[0];
            const isCourseOwner =
                user.role === "teacher" &&
                lecture.course_instructor_id === user.id;
            const canView =
                user.role === "admin" ||
                lecture.is_preview ||
                isCourseOwner ||
                await verifyEnrollment(client, user.id, lecture.course_id);

            if (!canView) {
                throw new ApiError(403, "You do not have access to this lecture");
            }

            const { course_instructor_id, ...lectureDetails } = lecture;
            return lectureDetails;
        } finally {
            client.release();
        }
    }

    async createLecture(data, user) {
        const parsed = createLectureSchema.safeParse(data);
        if (!parsed.success) {
            throw new ApiError(400, "Validation failed", parsed.error.issues);
        }

        const {
            courseId,
            title,
            moduleId,
            isPreview = false,
            videoUrl,
            durationSec = 0
        } = parsed.data;

        const client = await pool.connect();
        try {
            const { rows: modules } = await findModuleById(client, moduleId);
            if (modules.length === 0) {
                throw new ApiError(404, "Module not found");
            }

            const moduleCourseId = modules[0].course_id;
            if (moduleCourseId.toLowerCase() !== courseId.toLowerCase()) {
                throw new ApiError(400, "Module does not belong to the specified course");
            }
            await assertCourseOwnerOrAdmin(client, moduleCourseId, user);

            const { rows } = await insertLecture(
                client, moduleId, moduleCourseId, title, videoUrl, durationSec, isPreview
            );
            return rows[0];
        } catch (error) {
            if (error instanceof ApiError) throw error;
            if (error.code === "23505") {
                throw new ApiError(400, "A lecture already exists at this position in this module.");
            }
            console.error("Error creating lecture:", error);
            throw new ApiError(500, "Failed to create lecture");
        } finally {
            client.release();
        }
    }

    async updateLectureDetails(lectureId, data, user) {
        const parsed = updateLectureSchema.safeParse(data);
        if (!parsed.success) {
            throw new ApiError(400, "Validation failed", parsed.error.issues);
        }

        const client = await pool.connect();
        try {
            // 1. Get existing lecture to fall back on current values if not provided
            console.log(`Updating lecture ${lectureId} with data:`, data);
            const { rows: existingRows } = await findLectureForAccessById(client, lectureId);
            if (existingRows.length === 0) throw new ApiError(404, "Lecture not found");
            const existing = existingRows[0];
            await assertCourseOwnerOrAdmin(client, existing.course_id, user);

            let videoUrl = parsed.data.videoUrl ?? existing.video_url;
            let durationSec = parsed.data.durationSec ?? existing.duration_sec;

            // 2. Handle new video upload
            // if (localFilePath) {
            //     const uploadResult = await uploadVideo(localFilePath);
            //     if (!uploadResult) throw new ApiError(500, "Failed to upload new video");
            //     videoUrl = uploadResult.secure_url;
            //     durationSec = Math.round(uploadResult.duration || 0);
            // }

            // 3. Perform Update
            const { rows } = await updateLectureById(
                client,
                lectureId,
                parsed.data.title ?? existing.title,
                durationSec,
                parsed.data.isPreview ?? existing.is_preview
            );
            
            return rows[0];
        } finally {
            client.release();
        }
    }

    async updateLecturePosition(lectureId, newPosition, user) {
        newPosition = Number(newPosition);
        if (!Number.isInteger(newPosition) || newPosition < 1) {
            throw new ApiError(400, "Position must be a positive integer");
        }

        const client = await pool.connect();
        let transactionStarted = false;
        try {
            const { rows } = await findLectureForAccessById(client, lectureId);
            if (rows.length === 0) throw new ApiError(404, "Lecture not found");
            
            const lecture = rows[0];
            await assertCourseOwnerOrAdmin(client, lecture.course_id, user);
            
            // If position isn't changing, do nothing to save DB load
            if (lecture.position === newPosition) return lecture;

            await client.query('BEGIN');
            transactionStarted = true;
            const updatedLecture = await reorderLecturesInDb(
                client, 
                lecture.module_id, // Notice we scope this to the module_id
                lectureId, 
                lecture.position, 
                newPosition
            );
            await client.query('COMMIT');
            transactionStarted = false;

            return updatedLecture;
        } catch (error) {
            if (transactionStarted) {
                await client.query('ROLLBACK');
            }
            if (error instanceof ApiError) throw error;
            console.error("Reorder error:", error);
            throw new ApiError(500, "Failed to reorder lectures");
        } finally {
            client.release();
        }
    }

    async deleteLecture(lectureId, user) {
        const client = await pool.connect();
        let transactionStarted = false;
        try {
            const { rows } = await findLectureForAccessById(client, lectureId);
            if (rows.length === 0) throw new ApiError(404, "Lecture not found");
            
            const lecture = rows[0];
            await assertCourseOwnerOrAdmin(client, lecture.course_id, user);

            await client.query('BEGIN');
            transactionStarted = true;
            await deleteLectureAndShift(
                client, 
                lecture.module_id, 
                lectureId, 
                lecture.position
            );
            await client.query('COMMIT');
            transactionStarted = false;

        } catch (error) {
            if (transactionStarted) {
                await client.query('ROLLBACK');
            }
            if (error instanceof ApiError) throw error;
            console.error("Delete shift error:", error);
            throw new ApiError(500, "Failed to delete lecture");
        } finally {
            client.release();
        }
    }
}

export const lectureService = new LectureService();

