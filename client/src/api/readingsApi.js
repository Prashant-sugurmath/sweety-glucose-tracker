import api from "./axios";

export const getReadings = async (
    date,
    signal,
    page = 1,
    limit = 10
) => {
    const params = {
        page,
        limit
    };

    if (date) {
        params.date = date;
    }

    const response = await api.get("/readings", {
        params,
        signal
    });

    return response.data;
};

export const createReading = async (data) => {
    const response = await api.post(
        "/readings",
        data
    );

    return response.data;
};

export const updateReading = async (id, data) => {
    const response = await api.put(
        `/readings/${id}`,
        data
    );

    return response.data;
};

export const deleteReading = async (id) => {
    const response = await api.delete(
        `/readings/${id}`
    );

    return response.data;
};