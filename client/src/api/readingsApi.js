import api from "./axios";

export const getReadings = async (date, signal) => {
    const response = await api.get("/readings", {
        params: { date },
        signal
    });

    return response.data;
};

export const createReading = async (reading) => {
    const response = await api.post(
        "/readings",
        reading
    );

    return response.data;
};

export const updateReading = async (id, reading) => {
    const response = await api.put(
        `/readings/${id}`,
        reading
    );

    return response.data;
};

export const deleteReading = async (id) => {
    const response = await api.delete(
        `/readings/${id}`
    );

    return response.data;
};