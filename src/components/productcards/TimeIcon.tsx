import timeIcon from "@/assets/time_icon.svg";

interface TimeIconProps {
  size?: number;
  className?: string;
}

/** Delivery-ETA clock icon. */
const TimeIcon = ({ size = 9, className = "" }: TimeIconProps) => (
  <span
    aria-hidden="true"
    className={`inline-block shrink-0 bg-current ${className}`}
    style={{
      width: size,
      height: size,
      maskImage: `url(${(timeIcon as any).src ?? timeIcon})`,
      WebkitMaskImage: `url(${(timeIcon as any).src ?? timeIcon})`,
      maskRepeat: "no-repeat",
      WebkitMaskRepeat: "no-repeat",
      maskSize: "contain",
      WebkitMaskSize: "contain",
      maskPosition: "center",
      WebkitMaskPosition: "center",
    }}
  />
);

export default TimeIcon;
