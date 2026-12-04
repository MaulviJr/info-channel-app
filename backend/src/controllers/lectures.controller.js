import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { lectureService } from "../services/lectures.service.js";

// GET /api/v1/modules/:moduleId/lectures
const getLecturesForModule = asyncHandler(async (req, res) => {
    const { moduleId } = req.params;
    
    const lectures = await lectureService.getLecturesByModule(moduleId);
    
    return res.status(200).json(
        new ApiResponse(200, { lectures }, "Lectures fetched successfully")
    );
});

// GET /api/v1/lectures/:lectureId
const getLecture = asyncHandler(async (req, res) => {
    const { lectureId } = req.params;
    
    const lecture = await lectureService.getLectureById(lectureId, req.user);
    
    return res.status(200).json(
        new ApiResponse(200, { lecture }, "Lecture fetched successfully")
    );
});

// POST /api/v1/lectures
// Body: { courseId, moduleId, title, position, isPreview, durationSec }
// File: video file (optional, handled by multer)
const createLecture = asyncHandler(async (req, res) => {
    const data = { ...req.body, moduleId: req.params.moduleId };
    const lecture = await lectureService.createLecture(data, req.user);
    
    return res.status(201).json(
        new ApiResponse(201, { lecture }, "Lecture created successfully")
    );
});

// PUT /api/v1/lectures/:id
// Body: { title, isPreview, durationSec } (all optional)
// File: new video file (optional)
const updateLecture = asyncHandler(async (req, res) => {
     console.log('Received reorder request with body in update:', req.body);
    const { lectureId } = req.params;
    // console.log(req.params);
    const lecture = await lectureService.updateLectureDetails(lectureId, req.body, req.user);
    
    return res.status(200).json(
        new ApiResponse(200, { lecture }, "Lecture updated successfully")
    );
});

// PATCH /api/v1/lectures/:id/reorder
// Body: { newPosition }
const reorderLecture = asyncHandler(async (req, res) => {
    console.log('Received reorder request with body in reorder:', req.body);
    const { lectureId,newPosition } = req.body;
    // const {  } = req.body;
    
    const updatedLecture = await lectureService.updateLecturePosition(lectureId, newPosition, req.user);
    
    return res.status(200).json(
        new ApiResponse(200, { lecture: updatedLecture }, "Lecture position updated")
    );
});

// DELETE /api/v1/lectures/:id
const deleteLecture = asyncHandler(async (req, res) => {
    const { lectureId } = req.params;
    
    await lectureService.deleteLecture(lectureId, req.user);
    
    return res.status(200).json(
        new ApiResponse(200, null, "Lecture deleted successfully")
    );
});

export {
    getLecturesForModule,
    getLecture,
    createLecture,
    updateLecture,
    reorderLecture,
    deleteLecture
};