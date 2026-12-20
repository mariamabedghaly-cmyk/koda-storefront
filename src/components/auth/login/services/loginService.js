import { API } from "../../../../API";

export const loginUser = async (data) => {
  try {
    const response = await API.request({
      method: "POST",
      url: "/auth/login",
      data: data,
    });
    return response.data;
  } catch (error) {
    return error.response?.data || {
      success: false,
      message: "Something went wrong, please check your connection and try again",
    };
  }
};
