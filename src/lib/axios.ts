import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: "", // BASE_URL provenant de AWS
  withCredentials: true,
});
