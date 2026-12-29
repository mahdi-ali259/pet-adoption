export const apiUrl = (process.env.REACT_APP_API_URL?.trim() || "http://localhost:5001").replace(/\/+$/, "");
