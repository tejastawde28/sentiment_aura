import axios from "axios";

const BACKEND_BASE_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

export async function processText(text) {
    const res = await axios.post(`${BACKEND_BASE_URL}/process_text`, { text });
    return res.data;
}