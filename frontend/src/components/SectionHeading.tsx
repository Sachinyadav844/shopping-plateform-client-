interface SectionHeadingProps {
  title: string;
  subtitle?: string;
}

const SectionHeading = ({ title, subtitle }: SectionHeadingProps) => (
  <div className="text-center mb-12 temple-divider">
    <h2 className="font-heading text-3xl md:text-4xl text-foreground">{title}</h2>
    {subtitle && (
      <p className="mt-3 text-muted-foreground font-body text-lg">{subtitle}</p>
    )}
  </div>
);

export default SectionHeading;
