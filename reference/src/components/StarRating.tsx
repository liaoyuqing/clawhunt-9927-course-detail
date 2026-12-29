interface StarRatingProps {
  stars: number;
}

export default function StarRating({ stars }: StarRatingProps) {
  const clamped = Math.max(0, Math.min(5, Math.round(stars)));
  return (
    <span className="stars" role="img" aria-label={`${clamped} 星`}>
      <span aria-hidden="true">{"★".repeat(clamped)}{"☆".repeat(5 - clamped)}</span>
    </span>
  );
}
