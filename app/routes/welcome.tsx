import { useState } from "react";
import { useNavigate } from "react-router";
import { Link } from "react-router";
import BackButton from "~/components/BackButton";
import PrimaryButton from "~/components/PrimaryButton";
import SecondaryButton from "~/components/SecondaryButton";

type Slide = {
  title: string;
  image: string;
  description?: string;
  buttonLabel: string;
  buttonVariant: "primary" | "secondary";
};

const slides: Slide[] = [
  {
    title: "Dive in with Book Space, where books meet connection",
    image: "/assets/welcome/slide_1.svg",
    buttonLabel: "Get Started",
    buttonVariant: "primary",
  },
  {
    title: "Personalized Book Recommendations",
    image: "/assets/welcome/slide_2.svg",
    description:
      "Tell us what you like, and we’ll do the rest. Get handpicked recommendations based on your favorite genres and reading habits.",
    buttonLabel: "Next",
    buttonVariant: "secondary",
  },
  {
    title: "Join the Conversation",
    image: "/assets/welcome/slide_3.svg",
    description:
      "Chat about the books you love, share reviews, and join book clubs with a community of passionate readers.",
    buttonLabel: "Next",
    buttonVariant: "secondary",
  },
  {
    title: "Track Your Reading Journey",
    image: "/assets/welcome/slide_4.svg",
    description:
      "Set reading goals, track your progress, and keep a record of every book you’ve finished, because every chapter counts.",
    buttonLabel: "Get Started",
    buttonVariant: "primary",
  },
];

export default function Welcome() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const slide = slides[step];
  const isFirst = step === 0;
  const isLast = step === slides.length - 1;

  function handleNext() {
    if (isLast) {
      navigate("/onboarding");
      return;
    }
    setStep((step) => step + 1);
  }

  return (
    <div>
      {!isFirst && (
        <div className="flex justify-between pt-6">
          <button onClick={() => setStep((step) => step - 1)}>
            <BackButton to="#" />
          </button>
          <Link to="/onboarding">Skip</Link>
        </div>
      )}

      <div>
        <div>
          {isFirst ? (
            <div>
              <h1>{slide.title}</h1>
              <img
                src={slide.image}
                alt={slide.title}
                className="justify-self-center"
              />
            </div>
          ) : (
            <>
              <img
                src={slide.image}
                alt={slide.title}
                className="justify-self-center"
              />
              <div className="grid gap-4">
                <h1>{slide.title}</h1>
                {slide.description && <p>{slide.description}</p>}
              </div>
            </>
          )}
        </div>
      </div>

      {slide.buttonVariant === "primary" ? (
        <PrimaryButton onClick={handleNext}>{slide.buttonLabel}</PrimaryButton>
      ) : (
        <SecondaryButton onClick={handleNext}>
          {slide.buttonLabel}
        </SecondaryButton>
      )}
    </div>
  );
}
