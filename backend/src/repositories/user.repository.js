export const findOneUserByEmail = (client, email) =>
    client.query(
        "SELECT id, name, email, role, password_hash FROM users WHERE email = $1",
        [email]
    );

export const findOneUserByEmailMinimal = (client, email) =>
    client.query("SELECT id FROM users WHERE email = $1", [email]);

export const findOneStudentProfileByCnic = (client, cnic) =>
    client.query("SELECT user_id FROM student_profiles WHERE cnic = $1", [cnic]);

export const findOneStudentProfileByGrNumber = (client, grNumber) =>
    client.query(
        "SELECT user_id FROM student_profiles WHERE gr_number = $1",
        [grNumber]
    );

export const createUser = (client, name, email, passwordHash, role) =>
    client.query(
        "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at",
        [name, email, passwordHash, role]
    );

export const createStudentProfile = (
    client,
    userId,
    profilePictureUrl,
    cellNumber,
    whatsappNumber,
    dateOfBirth,
    education,
    cnic,
    religion,
    fatherName,
    fatherCellNumber,
    fatherWhatsappNumber,
    fatherCnic,
    fatherOccupation,
    address,
    leadSource,
    grNumber
) =>
    client.query(
        "INSERT INTO student_profiles (user_id, profile_picture_url, cell_number, whatsapp_number, date_of_birth, education, cnic, religion, father_name, father_cell_number, father_whatsapp_number, father_cnic, father_occupation, address, lead_source, gr_number) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING profile_picture_url, cell_number, whatsapp_number, date_of_birth, education, cnic, religion, father_name, father_cell_number, father_whatsapp_number, father_cnic, father_occupation, address, lead_source, gr_number",
        [
            userId,
            profilePictureUrl,
            cellNumber,
            whatsappNumber,
            dateOfBirth,
            education,
            cnic,
            religion,
            fatherName,
            fatherCellNumber,
            fatherWhatsappNumber,
            fatherCnic,
            fatherOccupation,
            address,
            leadSource,
            grNumber,
        ]
    );

export const findStudentProfileByUserId = (client, userId) =>
    client.query(
        "SELECT user_id, profile_picture_url, cell_number, whatsapp_number, date_of_birth, education, cnic, religion, father_name, father_cell_number, father_whatsapp_number, father_cnic, father_occupation, address, lead_source, gr_number FROM student_profiles WHERE user_id = $1",
        [userId]
    );

export const updateStudentProfile = (
    client,
    userId,
    profilePictureUrl,
    cellNumber,
    whatsappNumber,
    dateOfBirth,
    education,
    cnic,
    religion,
    fatherName,
    fatherCellNumber,
    fatherWhatsappNumber,
    fatherCnic,
    fatherOccupation,
    address,
    leadSource
) =>
    client.query(
        "UPDATE student_profiles SET profile_picture_url = $1, cell_number = $2, whatsapp_number = $3, date_of_birth = $4, education = $5, cnic = $6, religion = $7, father_name = $8, father_cell_number = $9, father_whatsapp_number = $10, father_cnic = $11, father_occupation = $12, address = $13, lead_source = $14, updated_at = CURRENT_TIMESTAMP WHERE user_id = $15 RETURNING user_id, profile_picture_url, cell_number, whatsapp_number, date_of_birth, education, cnic, religion, father_name, father_cell_number, father_whatsapp_number, father_cnic, father_occupation, address, lead_source, gr_number",
        [
            profilePictureUrl,
            cellNumber,
            whatsappNumber,
            dateOfBirth,
            education,
            cnic,
            religion,
            fatherName,
            fatherCellNumber,
            fatherWhatsappNumber,
            fatherCnic,
            fatherOccupation,
            address,
            leadSource,
            userId,
        ]
    );

    export const updateUserProfile = (client, userId, name, email) =>
        client.query(
            `UPDATE users
             SET name = COALESCE($1, name),
                 email = COALESCE($2, email)
             WHERE id = $3
             RETURNING id, name, email, role, created_at`,
            [name, email, userId]
        );

export const updateUserRefreshToken = (
    client,
    userId,
    refreshToken,
    refreshTokenExpiresAt
) =>
    client.query(
        "UPDATE users SET refresh_token = $1, refresh_token_expires_at = $2 WHERE id = $3",
        [refreshToken, refreshTokenExpiresAt, userId]
    );


export const listUsers = (client, limit, offset) =>
    client.query(
        "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2",
        [limit, offset]
    );

export const findOneUserById = (client, userId) =>
    client.query(
        "SELECT id, name, email, role, created_at FROM users WHERE id = $1",
        [userId]
    );

export const deleteUserById = (client, userId) =>
    client.query("DELETE FROM users WHERE id = $1", [userId]);

export const listStudentsWithProfiles = (client, limit, offset) =>
    client.query(
        `
        SELECT
            u.id,
            u.name,
            u.email,
            u.role,
            u.created_at,

            sp.cell_number,
            sp.date_of_birth,
            sp.cnic,
            sp.father_name,
            sp.father_cell_number,
            sp.address,
            sp.education,
            sp.lead_source

        FROM users u

        LEFT JOIN student_profiles sp
        ON u.id = sp.user_id

        WHERE u.role = 'student'

        ORDER BY u.created_at DESC

        LIMIT $1 OFFSET $2
        `,
        [limit, offset]
    );


export const getTeacherStats = (client, teacherId) =>
    client.query(
        `SELECT
    (
        SELECT COUNT(*)
        FROM courses
        WHERE instructor_id = $1
    ) AS "totalCourses",
    (
        SELECT COUNT(DISTINCT e.student_id)
        FROM enrollments e
        JOIN courses c ON c.id = e.course_id
        WHERE c.instructor_id = $1
        AND e.status IN ('active', 'completed')
    ) AS "totalStudents";`,[teacherId])
    ;

export const getStudentsForTeacher = (client, teacherId) =>
    client.query(
        `SELECT
    TO_CHAR(DATE_TRUNC('month', e.enrolled_at), 'Mon YYYY') AS month,
    COUNT(DISTINCT e.student_id) AS students
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE c.instructor_id = $1
AND e.status IN ('active', 'completed')
AND e.enrolled_at >= DATE_TRUNC('month', NOW()) - INTERVAL '5 months'
GROUP BY DATE_TRUNC('month', e.enrolled_at)
ORDER BY DATE_TRUNC('month', e.enrolled_at) ASC;
    `, [teacherId]
    )

    export const getCoursePopularityForTeacher = (client, teacherId) =>
    client.query(
        `SELECT
    CASE
        WHEN LENGTH(c.title) > 25
        THEN SUBSTRING(c.title, 1, 25) || '...'
        ELSE c.title
    END AS course,
    COUNT(e.id) AS students
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
    AND e.status IN ('active', 'completed')
WHERE c.instructor_id = $1
GROUP BY c.id, c.title
ORDER BY students DESC;` , [teacherId]
    );


export const setResetToken = (client, userId, tokenHash, expiresAt) =>
    client.query(
        "UPDATE users SET reset_password_token = $1, reset_password_expires_at = $2 WHERE id = $3",
        [tokenHash, expiresAt, userId]
    );

export const findUserByResetTokenHash = (client, tokenHash) =>
    client.query(
        "SELECT id, email FROM users WHERE reset_password_token = $1 AND reset_password_expires_at > NOW()",
        [tokenHash]
    );

export const updatePasswordAndClearToken = (client, userId, passwordHash) =>
    client.query(
        `UPDATE users
         SET password_hash = $1, reset_password_token = NULL, reset_password_expires_at = NULL
         WHERE id = $2`,
        [passwordHash, userId]
    );