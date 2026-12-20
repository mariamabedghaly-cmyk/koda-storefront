import { API } from "../../../../API";

export const forgetPassword = async (email) => {
  try {
    const response = await API.request({
      method: "POST",
      url: "/auth/forgot-password/send-otp",
      data: email,
    });
    return response.data;
  } catch (error) {
    return error.response?.data || {
      success: false,
      message: "Something went wrong, please check your connection and try again",
    };
  }
};
