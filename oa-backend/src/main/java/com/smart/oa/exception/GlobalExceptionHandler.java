package com.smart.oa.exception;

import com.smart.oa.util.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(CustomException.class)
    public Result<?> handleCustomException(CustomException e) {
        log.error("Business error: {}", e.getMessage());
        return Result.error(e.getCode(), e.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<?> handleValidationException(MethodArgumentNotValidException e) {
        String msg = e.getBindingResult().getAllErrors().get(0).getDefaultMessage();
        log.error("Validation error: {}", msg);
        return Result.error(400, msg);
    }

    @ExceptionHandler(Exception.class)
    public Result<?> handleException(Exception e) {
        log.error("System error", e);
        String detailedMessage = e.getClass().getName() + ": " + e.getMessage();
        if (e.getStackTrace() != null && e.getStackTrace().length > 0) {
            detailedMessage += " (at " + e.getStackTrace()[0].toString() + ")";
        }
        if (e.getCause() != null) {
            detailedMessage += " | Cause: " + e.getCause().getClass().getName() + ": " + e.getCause().getMessage();
        }
        return Result.error(500, "系统内部错误：" + detailedMessage);
    }
}
