import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

type Article = {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
  imagePosition?: string;
};

const articles: Article[] = [
  {
    id: "glm",
    slug: "green-lipped-mussel-dogs",
    category: "Joints & Mobility",
    title: "The New Zealand Shellfish That's Changing How We Think About Dog Joints",
    excerpt:
      "Most people haven't heard of Green-Lipped Mussel. Which is strange, because it might be the single best thing you can give a dog with stiff joints, a dull coat, or low energy.",
    image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80&auto=format",
  },
  {
    id: "toppers-vs-supplements",
    slug: "dog-food-toppers-vs-supplements",
    category: "Nutrition",
    title: "Toppers vs Supplements. They Are Not the Same Thing.",
    excerpt:
      "Dog owners use these words interchangeably. They shouldn't. The difference matters more than most people realise, and understanding it will help you make a much better choice for your dog.",
    image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&q=80&auto=format",
    imagePosition: "center 35%",
  },
  {
    id: "gut-health",
    slug: "leaky-gut-dogs",
    category: "Gut Health",
    title: "Your Dog's Gut Is Trying to Tell You Something. Here's How to Listen.",
    excerpt:
      "Loose stools. Itchy skin. Low energy after meals. Recurring ear infections. Most dog owners treat these as separate problems. They are usually not.",
    image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&q=80&auto=format",
  },
  {
    id: "ancestral-organ",
    slug: "organ-meat-dogs",
    category: "Immunity",
    title: "The Food Your Dog's Ancestors Ate First. And Why Modern Dogs Are Missing It.",
    excerpt:
      "When a wolf makes a kill, the first thing it eats isn't the muscle meat. It's the organs. This isn't random behaviour. It's nutritional intelligence that took thousands of years to develop.",
    image: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&q=80&auto=format",
  },
  {
    id: "which-one",
    slug: "choosing-dog-topper",
    category: "Getting Started",
    title: "Not Every Dog Needs the Same Thing. Here's How to Figure Out What Yours Does.",
    excerpt:
      "The three BioLogica toppers are not interchangeable. They do different things, for different dogs, at different life stages. Here is how to think about which one makes sense for yours.",
    image: "https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?w=800&q=80&auto=format",
  },
];

const ArticleCard = ({ article, hero = false, delay = 0 }: { article: Article; hero?: boolean; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
    className="group"
  >
    <Link
      to={`/blog/${article.slug}`}
      className={`relative flex flex-col overflow-hidden rounded-2xl bg-card border border-border text-left card-lift ${
        hero ? "" : "h-[480px]"
      }`}
    >
      <div
        className={`relative overflow-hidden ${hero ? "h-[480px]" : "h-[240px] flex-shrink-0"}`}
      >
        <img
          src={article.image}
          alt={article.title}
          loading="lazy"
          style={{ objectPosition: article.imagePosition ?? (hero ? "center top" : "top") }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
              </div>
      <div className="flex flex-1 flex-col gap-3 p-6 md:p-8">
        <span className="t-label inline-flex w-fit items-center rounded-full bg-muted px-3 py-1 text-foreground">
          {article.category}
        </span>
        <h3
          className="t-h3 text-foreground"
        >
          {article.title}
        </h3>
        <p className="t-body line-clamp-2 text-muted-foreground">{article.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-semibold text-foreground transition-colors duration-150 group-hover:text-foreground/70">
          Read article
          <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  </motion.div>
);

const JournalSection = () => {
  const [hero, ...rest] = articles;

  return (
    <section id="journal" className="section-padding" style={{ backgroundColor: "#F5F7F2" }}>
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 lg:mb-14"
        >
          <span className="t-label mb-3 block">
            From the Journal
          </span>
          <h2 className="t-h2 text-foreground">
            Things worth knowing about your dog
          </h2>
          <p className="t-lede mt-4 text-muted-foreground">
            No jargon. No fluff. Just useful things.
          </p>
        </motion.div>

        <div className="grid gap-4 lg:gap-6">
          <ArticleCard article={hero} hero delay={0} />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
            {rest.map((article, i) => (
              <ArticleCard key={article.id} article={article} delay={i * 0.06} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default JournalSection;
