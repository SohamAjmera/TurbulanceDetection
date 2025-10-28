import { TurbulencePredictor } from "./TurbulencePredictor";
import { AuthWrapper } from "@/components/auth/AuthWrapper";
import { Toaster } from "@/components/ui/toaster";

const Index = () => {
  return (
    <AuthWrapper>
      <TurbulencePredictor />
      <Toaster />
    </AuthWrapper>
  );
};

export default Index;
