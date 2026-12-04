import api from './axios.js';

const toCourseRequestBody = (payload) => {
    if (!(payload.thumbnail instanceof File)) {
        const courseData = { ...payload };
        delete courseData.thumbnail;
        return courseData;
    }

    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
        if (key !== 'thumbnail' && value !== undefined && value !== null) {
            formData.append(key, String(value));
        }
    });
    formData.append('thumbnail', payload.thumbnail);
    return formData;
};

const listCoursesAPI = async (params = {}) => {
    // params can include { page: 1, limit: 10 }
    const response = await api.get('/courses', { params });
    return response;
};

const listAllCoursesForStaffAPI = async (params = {}) => {
    const response = await api.get('/courses/all', { params });
    return response;
};

const listMyCoursesAPI = async (params = {}) => {
    const response = await api.get('/courses/all', { params });
    return response;
};

const getCourseByIdAPI = async (courseId) => {
    const response = await api.get(`/courses/${courseId}`);
    return response;
};

const createCourseAPI = async (payload) => {
    const response = await api.post('/courses/create-course', toCourseRequestBody(payload));
    return response;
};

const updateCourseAPI = async (courseId, payload) => {
    const response = await api.put(`/courses/${courseId}`, toCourseRequestBody(payload));
    return response;
};

const deleteCourseAPI = async (courseId) => {
    const response = await api.delete(`/courses/${courseId}`);
    return response;
};

const toggleCoursePublishAPI = async (courseId) => {
    const response = await api.patch(`/courses/${courseId}/publish`);
    return response;
};

const getCourseWithModulesAndLecturesAPI = async (courseId) => {
    console.log(`API call to get course details for course ID: ${courseId}`);
    const response = await api.get(`/courses/${courseId}/details`);
    return response;
}

export {
    listCoursesAPI,
    listAllCoursesForStaffAPI,
    listMyCoursesAPI,
    getCourseByIdAPI,
    createCourseAPI,
    updateCourseAPI,
    deleteCourseAPI,
    toggleCoursePublishAPI,
    getCourseWithModulesAndLecturesAPI
}