
import { SignIn } from "@clerk/nextjs";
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

export default function SignInPage() {
  return (
    <AuthLayout
      eyebrow="Your EcoSage account"
      title="Welcome back."
      description="Your considered choices are just a step away. Sign in to continue where you left off."
      panelEyebrow="A familiar place to return"
      panelTitle={
        <>
          Good choices.
          <br />
          <span className="italic text-[#C5D1BC]">
            Better everyday living.
          </span>
        </>
      }
      panelDescription="Come back to the things you love, keep your shopping experience connected, and discover thoughtful alternatives for everyday life."
      footerText="Your account information is handled securely through Clerk authentication."
    >
      <Suspense fallback={<LoadingState />}>
        <SignIn
          path="/sign-in"
          routing="path"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/"
          signUpFallbackRedirectUrl="/"
          appearance={clerkAppearance}
        />
      </Suspense>
    </AuthLayout>
  );
}
