
import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth-layout";

const clerkAppearance = {
  variables: {
    colorPrimary: "#304B38",
    colorBackground: "#FAF9F6",
    colorText: "#263B2C",
    colorTextSecondary: "#85877C",
    colorInputBackground: "#FFFFFF",
    colorInputText: "#263B2C",
    borderRadius: "3px",
    fontFamily: "Inter, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full border-0 bg-transparent p-0 shadow-none",
    header: "hidden",
    socialButtons: "flex flex-col gap-3",
    socialButtonsBlockButton:
      "h-[50px] rounded-[3px] border border-[#E4E5DC] bg-white shadow-none transition-all hover:border-[#9BA995] hover:bg-[#F7F7F2]",
    socialButtonsBlockButtonText:
      "text-[12px] font-medium text-[#354535]",
    dividerLine: "bg-[#E9E7DF]",
    dividerText:
      "text-[9px] font-medium uppercase tracking-[0.17em] text-[#A0A195]",
    formFieldLabel:
      "mb-2 text-[11px] font-medium text-[#465646]",
    formFieldInput:
      "h-[48px] rounded-[3px] border-[#E5E5DC] bg-white px-4 text-[13px] shadow-none transition focus:border-[#75866E] focus:ring-0",
    formFieldInputShowPasswordButton:
      "text-[#7B8974]",
    formButtonPrimary:
      "mt-2 h-[49px] rounded-[3px] bg-[#304B38] text-[12px] font-medium tracking-wide text-white shadow-none transition hover:bg-[#243B2C]",
    footer: "mt-5",
    footerActionText: "text-[11px] text-[#85877C]",
    footerActionLink:
      "text-[11px] font-semibold text-[#304B38] underline underline-offset-4 hover:text-[#71836B]",
    formFieldAction:
      "text-[11px] font-medium text-[#536B4F] hover:text-[#304B38]",
    identityPreview:
      "rounded-[3px] border-[#E5E5DC] bg-white",
    alert: "rounded-[3px]",
  },
};

function LoadingState() {
  return (
    <div className="flex min-h-[300px] items-center justify-center">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#E1E5DC] border-t-[#304B38]" />
    </div>
  );
}

export default function SignUpPage() {
  return (
    <AuthLayout
      eyebrow="Join the EcoSage community"
      title="A thoughtful beginning."
      description="Create your account and bring your everyday essentials, orders, and discoveries together."
      panelEyebrow="Make room for better choices"
      panelTitle={
        <>
          A little more
          <br />
          <span className="italic text-[#C5D1BC]">
            thought in every choice.
          </span>
        </>
      }
      panelDescription="Discover a more considered way to shop. Create your EcoSage account and start building an experience around the things that matter."
      footerText="By creating an account, you agree to EcoSage's applicable terms and privacy policy."
    >
      <Suspense fallback={<LoadingState />}>
        <SignUp
          path="/sign-up"
          routing="path"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/"
          signInFallbackRedirectUrl="/"
          appearance={clerkAppearance}
        />
      </Suspense>
    </AuthLayout>
  );
}
