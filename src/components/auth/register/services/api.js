import { API } from "../../../../API";

export const registerUser = async (data) => {
  try {
    const response = await API.request({
      method: "POST",
      url: "/auth/register/send-otp",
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
