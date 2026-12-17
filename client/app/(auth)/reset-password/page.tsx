import { Suspense } from "react";
import ResetPasswordForm from "@/components/auth/reset-password/ResetPasswordForm";

const ResetPasswordPage = () => (
  <Suspense fallback={null}>
    <ResetPasswordForm />
  </Suspense>
);

export default ResetPasswordPage;
