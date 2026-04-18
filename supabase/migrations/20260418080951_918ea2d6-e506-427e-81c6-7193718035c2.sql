-- Allow admins to delete profiles
CREATE POLICY "Admins can delete profiles"
ON public.profiles
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Allow admins to delete user_balances
CREATE POLICY "Admins can delete balances"
ON public.user_balances
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));