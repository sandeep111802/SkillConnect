package com.skillconnect.auth.exception;

/** Thrown when an administrator tries the student login (or the other way round). */
public class WrongLoginPortalException extends RuntimeException {
    public WrongLoginPortalException(String message) {
        super(message);
    }
}
