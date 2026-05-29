package com.smart.oa.config;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.smart.oa.exception.CustomException;
import com.smart.oa.util.JwtUtils;
import com.smart.oa.util.UserHolder;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.HashMap;
import java.util.Map;

@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtils jwtUtils;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 放行 OPTIONS 请求
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new CustomException(401, "未登录或登录凭证无效！");
        }

        String token = authHeader.substring(7);
        DecodedJWT decodedJWT = jwtUtils.verifyToken(token);
        if (decodedJWT == null) {
            throw new CustomException(401, "登录已过期，请重新登录！");
        }

        Long userId = decodedJWT.getClaim("userId").asLong();
        String username = decodedJWT.getClaim("username").asString();
        String role = decodedJWT.getClaim("role").asString();
        Long roleId = decodedJWT.getClaim("roleId").asLong();

        Map<String, Object> userMap = new HashMap<>();
        userMap.put("userId", userId);
        userMap.put("username", username);
        userMap.put("role", role);
        userMap.put("roleId", roleId);

        UserHolder.set(userMap);
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        UserHolder.remove();
    }
}
