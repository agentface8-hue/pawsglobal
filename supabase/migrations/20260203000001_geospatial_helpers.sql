-- Helper function to find nearby alerts
CREATE OR REPLACE FUNCTION get_nearby_alerts(
  lat FLOAT,
  lng FLOAT,
  radius_m FLOAT
)
RETURNS SETOF alerts
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM alerts
  WHERE ST_DWithin(
    location,
    ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography,
    radius_m
  )
  AND status = 'active'
  ORDER BY ST_Distance(
    location,
    ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
  );
END;
$$;
