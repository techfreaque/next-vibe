-- The app passes the pool's current month as the fourth argument on every call.
DROP FUNCTION IF EXISTS public.credits_get_pool_balance(uuid, uuid, numeric);
