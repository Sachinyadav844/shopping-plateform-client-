-- Create view for active OTPs (not expired, not verified)
CREATE VIEW IF NOT EXISTS active_otp_requests AS
SELECT * FROM phone_otp
WHERE expires_at > NOW()
  AND is_verified = FALSE
  AND attempt_count < max_attempts
ORDER BY created_at DESC;

-- Create function to verify OTP
CREATE OR REPLACE FUNCTION verify_phone_otp(
  p_phone_number VARCHAR(20),
  p_otp_code VARCHAR(6)
)
RETURNS TABLE(success BOOLEAN, message VARCHAR(200), session_id VARCHAR(100), user_id UUID) AS $$
DECLARE
  v_otp_record phone_otp;
  v_existing_session_id VARCHAR(100);
BEGIN
  SELECT * INTO v_otp_record FROM phone_otp
  WHERE phone_number = p_phone_number
    AND otp_code = p_otp_code
    AND expires_at > NOW()
    AND is_verified = FALSE
  ORDER BY created_at DESC
  LIMIT 1;
  
  IF v_otp_record IS NULL THEN
    UPDATE phone_otp
    SET attempt_count = attempt_count + 1
    WHERE phone_number = p_phone_number
      AND expires_at > NOW()
      AND is_verified = FALSE;
    
    RETURN QUERY SELECT FALSE::BOOLEAN, 'Invalid OTP. Please check and try again.'::VARCHAR(200), NULL::VARCHAR(100), NULL::UUID;
    RETURN;
  END IF;
  
  IF v_otp_record.attempt_count >= v_otp_record.max_attempts THEN
    RETURN QUERY SELECT FALSE::BOOLEAN, 'Maximum OTP attempts exceeded. Request a new OTP.'::VARCHAR(200), NULL::VARCHAR(100), NULL::UUID;
    RETURN;
  END IF;
  
  UPDATE phone_otp
  SET is_verified = TRUE,
      verified_at = NOW(),
      session_id = gen_random_uuid()::text
  WHERE id = v_otp_record.id;
  
  v_existing_session_id := (SELECT session_id FROM phone_otp WHERE id = v_otp_record.id);
  
  RETURN QUERY SELECT TRUE::BOOLEAN, 'OTP verified successfully'::VARCHAR(200), v_existing_session_id::VARCHAR(100), NULL::UUID;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to generate OTP
CREATE OR REPLACE FUNCTION generate_otp_for_phone(
  p_phone_number VARCHAR(20)
)
RETURNS TABLE(otp_code VARCHAR(6), session_id VARCHAR(100), retry_after_seconds INT, success BOOLEAN) AS $$
DECLARE
  v_otp_code VARCHAR(6);
  v_session_id VARCHAR(100);
  v_last_request TIMESTAMP;
  v_retry_seconds INT;
BEGIN
  SELECT created_at INTO v_last_request FROM phone_otp
  WHERE phone_number = p_phone_number
  ORDER BY created_at DESC
  LIMIT 1;
  
  IF v_last_request IS NOT NULL AND (NOW() - v_last_request) < INTERVAL '30 seconds' THEN
    v_retry_seconds := 30 - EXTRACT(EPOCH FROM (NOW() - v_last_request))::INT;
    RETURN QUERY SELECT NULL::VARCHAR(6), NULL::VARCHAR(100), v_retry_seconds::INT, FALSE::BOOLEAN;
    RETURN;
  END IF;
  
  DELETE FROM phone_otp
  WHERE phone_number = p_phone_number
    AND is_verified = FALSE
    AND expires_at > NOW()
    AND created_at < NOW() - INTERVAL '1 minute';
  
  v_otp_code := LPAD((RANDOM() * 1000000)::INT::VARCHAR, 6, '0');
  v_session_id := gen_random_uuid()::text;
  
  INSERT INTO phone_otp (phone_number, otp_code, session_id)
  VALUES (p_phone_number, v_otp_code, v_session_id);
  
  RETURN QUERY SELECT v_otp_code::VARCHAR(6), v_session_id::VARCHAR(100), 0::INT, TRUE::BOOLEAN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to clean up expired OTPs
CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS INT AS $$
DECLARE
  v_deleted_count INT;
BEGIN
  DELETE FROM phone_otp
  WHERE expires_at < NOW() - INTERVAL '1 hour';
  
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON phone_otp TO authenticated;
GRANT EXECUTE ON FUNCTION verify_phone_otp TO authenticated;
GRANT EXECUTE ON FUNCTION generate_otp_for_phone TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_expired_otps TO authenticated;
