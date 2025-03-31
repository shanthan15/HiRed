import jwt from "jsonwebtoken";
import { googleAuthCallback } from "../controllers/gauthController.js";
import config from "../utils/config.js";

jest.mock("jsonwebtoken");

describe("googleAuthCallback", () => {
  let req, res;

  beforeEach(() => {
    req = {
      user: { _id: "123", email: "test@example.com" },
      path: "/student/callback",
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      redirect: jest.fn(),
    };
  });

  it("should return 401 if user is not authenticated", () => {
    req.user = null;
    
    googleAuthCallback(req, res);
    
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Google authentication failed" });
  });

  it("should generate a token and redirect to student dashboard if path includes '/student'", () => {
    jwt.sign.mockReturnValue("mockedToken");
    
    googleAuthCallback(req, res);
    
    expect(jwt.sign).toHaveBeenCalledWith(
      { id: "123", email: "test@example.com" },
      config.SECRET_KEY,
      { expiresIn: "1h" }
    );
    expect(res.redirect).toHaveBeenCalledWith(
      `${config.REACT_APP_FRONT_END_API_URL}/student-dashboard?token=mockedToken`
    );
  });

  it("should generate a token and redirect to dashboard if path does not include '/student'", () => {
    req.path = "/auth/callback";
    jwt.sign.mockReturnValue("mockedToken");
    
    googleAuthCallback(req, res);
    
    expect(res.redirect).toHaveBeenCalledWith(
      `${config.REACT_APP_FRONT_END_API_URL}/dashboard?token=mockedToken`
    );
  });
});
