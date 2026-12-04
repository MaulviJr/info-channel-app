import { ApiError } from "../utils/ApiError.js";
import { findCourseOwnerById } from "../repositories/course.repository.js";

export const assertCourseOwnerOrAdmin = async (client, courseId, user) => {
    if (!user?.id) {
        throw new ApiError(401, "Unauthorized");
    }

    const { rows } = await findCourseOwnerById(client, courseId);
    if (rows.length === 0) {
        throw new ApiError(404, "Course not found");
    }

    const isCourseOwner =
        user.role === "teacher" && rows[0].instructor_id === user.id;
    if (user.role !== "admin" && !isCourseOwner) {
        throw new ApiError(403, "You do not have permission to manage this course");
    }
};
