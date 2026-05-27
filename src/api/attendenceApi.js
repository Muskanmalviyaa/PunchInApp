import api from "./api";

export const getClientByPcn = data => {
    return api.post('/api/attendance/get-clinics-by-pcn', data);
};

export const getClinicsByDateApi = data => {
    return api.post('/api/attendance/get-clinics-by-date', data);
};

export const punchInApi = () => {
    return api.get('/api/attendance/punch');
};

export const storePunchInApi = data => {
    return api.post('/api/attendance/store-punch', data);
};

export const reportListApi = data => {
    return api.post('/api/attendance/report/list', data);
}

export const exportAttendanceApi = data => {
    return api.post('/api/attendance/export', data);
}

export const getPcnListApi = () => {
    return api.get('/api/attendance/get-pcns');
};

export const getClientListApi = () => {
    return api.get('/api/attendance/get-clients');
};