package com.smart.oa.util;

import java.util.HashMap;
import java.util.Map;

public class UserHolder {
    private static final ThreadLocal<Map<String, Object>> THREAD_LOCAL = new ThreadLocal<>();

    public static void set(Map<String, Object> map) {
        THREAD_LOCAL.set(map);
    }

    public static Map<String, Object> get() {
        return THREAD_LOCAL.get();
    }

    public static Long getUserId() {
        Map<String, Object> map = THREAD_LOCAL.get();
        if (map != null) {
            Object id = map.get("userId");
            if (id instanceof Number) {
                return ((Number) id).longValue();
            }
        }
        return null;
    }

    public static String getUsername() {
        Map<String, Object> map = THREAD_LOCAL.get();
        return map != null ? (String) map.get("username") : null;
    }

    public static String getRole() {
        Map<String, Object> map = THREAD_LOCAL.get();
        return map != null ? (String) map.get("role") : null;
    }

    public static Long getRoleId() {
        Map<String, Object> map = THREAD_LOCAL.get();
        if (map != null) {
            Object rid = map.get("roleId");
            if (rid instanceof Number) {
                return ((Number) rid).longValue();
            }
        }
        return null;
    }

    public static void remove() {
        THREAD_LOCAL.remove();
    }
}
