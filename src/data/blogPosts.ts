import blogToppersHero from "@/assets/blog-toppers-hero.jpg";

export type BlogPost = {
  slug: string;
  pageTitle: string;
  metaDescription: string;
  heroImage: string;
  heroImagePosition?: string;
  category: string;
  title: string;
  content: string[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "why-we-removed-glm",
    pageTitle: "Why We Removed GLM from Joint Balance+ — BioLogica Pets",
    metaDescription:
      "We removed Green-Lipped Mussel from our own joint formula and replaced it with Boswellia and undenatured type II collagen. Here is why.",
    heroImage: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1200&q=80",
    category: "Joints & Mobility",
    title: "We Removed the Hero Ingredient from Our Own Joint Formula. Here Is Why.",
    content: [
      "Joint Balance+ launched with Green-Lipped Mussel (GLM) as its lead ingredient. GLM is a good marine omega source with genuine anti-inflammatory properties. We chose it because the ingredient-level evidence was broad and it tested well for palatability.",
      "Then we looked more closely at the dose-response data.",
      "## The problem with GLM in a dog supplement",
      "GLM works, but the canine evidence is at the ingredient level rather than at a specific standardised fraction. When we tried to publish a per-kilogram dose against a defined therapeutic range, we could not find a consensus range to cite. The human data is clearer than the canine data, and we are not making a human product.",
      "Boswellia is different. The active fraction (AKBA) is well characterised, the canine trial doses are published, and we can standardise every batch to not less than 30% AKBA and show exactly where our dose sits inside the therapeutic window. That is the level of transparency we want on every label.",
      "## What replaced it",
      "Two ingredients, each covering pathways GLM did not reach.",
      "Boswellia serrata standardised to 30% AKBA. Inhibits 5-LOX and blocks leukotriene synthesis. The published canine range is 5 to 40 mg per kilogram per day. Joint Balance+ delivers 26 mg per kilogram for a 10 kg dog and 20.8 mg per kilogram for a 25 kg dog. Both sit inside the range.",
      "Undenatured type II collagen. Collagen kept in its natural, undenatured form. It works through a different mechanism from Boswellia, which is why only a small amount is needed. Joint Balance+ has 60 mg in one sachet, which supplies about 3.3 mg of undenatured collagen.",
      "## What stayed",
      "Marine omega-3 (EPA and DHA from sardine and anchovy oil) stayed. So did marine collagen peptide and astaxanthin. The omega-3 and astaxanthin cover the COX and oxidative-stress pathways. Together with Boswellia and undenatured type II collagen, Joint Balance+ now addresses four non-overlapping anti-inflammatory pathways in a single sachet.",
      "## The result",
      "In our BJFE-01 evaluation, 10 of 12 dogs on the reformulated Joint Balance+ improved on the Helsinki Chronic Pain Index over four weeks. The mean index dropped from 24.6 to 16.9. Nine of 12 owners reported their dog moving better.",
      "We liked GLM. We like this formula more. The arithmetic is clearer, the evidence is more specific, and the results in real dogs were strong enough to publish in full.",
    ],
  },
  {
    slug: "dog-food-toppers-vs-supplements",
    pageTitle: "Dog Food Toppers vs Supplements — What's the Difference? | BioLogica Pets",
    metaDescription:
      "Dog food toppers and supplements are not the same thing. Here's the difference and why it matters for your dog's health.",
    heroImage: blogToppersHero,
    category: "Nutrition",
    title: "Toppers vs Supplements. They Are Not the Same Thing.",
    content: [
      "Dog owners use these words interchangeably. They shouldn't. The difference matters more than most people realise.",
      "## What's a supplement?",
      "A supplement is designed to add one specific nutrient that's missing. A vitamin D capsule. An iron tablet. A single-purpose intervention.",
      "Most dog supplements on the market are exactly this: isolated compounds, synthesised in a lab, pressed into a pill or stirred into a powder. They're cheap to produce, easy to dose, and they do a decent job of hitting a specific number on a blood panel.",
      "The problem is that isolated nutrients don't behave the same way in the body as nutrients from real food. Vitamin D from a capsule is absorbed differently than vitamin D from organ meat. Omega-3 from a synthetic source behaves differently than omega-3 from whole marine tissue. Your dog's gut evolved to process food, not isolated pharmaceutical compounds.",
      "## What's a topper?",
      "A topper is a whole-food addition to your dog's regular meal. Instead of isolating nutrients, it delivers them in the same matrix they would appear in naturally, alongside co-factors, enzymes, and other compounds that help the body actually absorb and use them.",
      "Think of it this way. Eating an orange gives you vitamin C. So does taking a synthetic vitamin C tablet. But the orange also delivers bioflavonoids that increase absorption by up to 30 percent. The tablet gives you the number. The orange gives you the result.",
      "A good topper does the same thing. It fills nutritional gaps using real food, so the nutrients land where they are supposed to.",
      "## Which one does your dog actually need?",
      "If your dog has a diagnosed deficiency that needs to be corrected quickly, a targeted supplement under vet guidance makes sense.",
      "For day-to-day nutrition support, a topper is almost always the better choice. You are not trying to fix one thing. You are maintaining overall health, coat condition, joint function, digestion, and energy over the long term. Real food does that better than isolated compounds.",
      "The sachet format matters too. Pre-portioned sachets mean you are giving the same amount every day without measuring. And because each sachet is sealed, the ingredients are not oxidising between uses the way an open tub of powder does.",
    ],
  },
  {
    slug: "leaky-gut-dogs",
    pageTitle: "Signs Your Dog Has Leaky Gut — and What to Do | BioLogica Pets",
    metaDescription:
      "Loose stools, itchy skin, low energy and recurring ear infections can all point to the same root cause — your dog's gut health.",
    heroImage: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1200&q=80",
    category: "Gut Health",
    title: "Your Dog's Gut Is Trying to Tell You Something. Here's How to Listen.",
    content: [
      "Loose stools. Itchy skin. Low energy after meals. Recurring ear infections.",
      "Most dog owners treat these as separate problems. They are usually not. They are often the same problem showing up in different places, and that problem is gut health.",
      "## What is leaky gut in dogs?",
      "The gut lining is designed to be selectively permeable. It lets nutrients through and keeps everything else out. When the gut lining is damaged or inflamed, that selectivity breaks down. Partially digested food particles, bacteria, and toxins pass through into the bloodstream. The immune system, encountering these things where they should not be, responds with inflammation.",
      "That inflammation can show up anywhere. Joints. Skin. Ears. Brain. Which is why gut problems in dogs so often look like completely unrelated issues.",
      "## Signs your dog might have a compromised gut",
      "Loose stools or inconsistent stool quality. Bloating or visible discomfort after eating. Skin rashes, hot spots, or persistent itching without a clear allergen. Recurring ear infections. Food sensitivities that seem to be getting worse over time. Low energy after meals. Excessive gas. A dull or brittle coat despite a decent diet.",
      "No single symptom confirms leaky gut. But if your dog is showing three or more of these, the gut is worth looking at.",
      "## What damages the gut lining?",
      "Antibiotics (necessary sometimes, but they wipe out the microbiome). Processed food with artificial preservatives. Chronic stress. Overuse of anti-inflammatories like Metacam. Grain-heavy diets that spike blood sugar and feed the wrong bacteria.",
      "## What actually helps",
      "The gut lining can repair itself, but it needs the right inputs. Fermentable fibre feeds the beneficial bacteria that produce short-chain fatty acids, which directly repair the cells lining the gut wall. Anti-inflammatory plant compounds reduce the local inflammation that prevents healing. Soothing, mucilaginous ingredients coat the gut while repair happens underneath.",
      "This is the logic behind Gut Balance+. It is a food-based gut repair formula designed to address the root cause, not just the symptoms.",
      "If your dog has been on antibiotics recently, has recurring digestive issues, or just seems off in ways you cannot quite pin down, starting with the gut is almost always the right call.",
    ],
  },
  {
    slug: "organ-meat-dogs",
    pageTitle: "Why Organ Meat Is the Most Nutrient-Dense Food for Dogs | BioLogica Pets",
    metaDescription:
      "Wolves eat organs first for a reason. Here's why organ meat contains 10–100x the nutrients of muscle meat, and why modern dogs are missing it.",
    heroImage: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=1200&q=80",
    category: "Immunity",
    title: "The Food Your Dog's Ancestors Ate First. And Why Modern Dogs Are Missing It.",
    content: [
      "When a wolf makes a kill, the first thing it eats is not the muscle meat. It is the organs. Liver first. Then kidney, heart, and spleen. The muscle meat comes last, or gets left for scavengers.",
      "This is not random behaviour. It is nutritional intelligence that took thousands of years to develop.",
      "## Why organs are different",
      "Muscle meat is mostly protein and fat. Good, but not complete.",
      "Organs are where the animal stores its most concentrated nutrients. The liver alone contains more vitamin A, B12, iron, copper, zinc, and CoQ10 than virtually any other food. Kidney is rich in selenium and riboflavin. Heart is one of the best natural sources of CoQ10 on the planet, which is essential for cardiac function and cellular energy.",
      "These are not trace amounts. Liver contains roughly 10 to 100 times the nutrients of the equivalent weight in muscle meat, depending on the nutrient you are measuring.",
      "## Why modern dog food is missing this",
      "Organ meat is inconvenient. It is perishable, has a short shelf life, and does not process well into kibble. Most commercial dog food uses muscle meat, grains, and synthetic vitamin additions to hit the numbers on a nutritional label.",
      "Hitting the number and delivering the nutrient are not the same thing. Synthetic vitamin A and natural vitamin A from liver are processed completely differently by the body. Bioavailability matters.",
      "## What organ feeding actually does",
      "Dogs fed regular organ-based nutrition typically show better coat condition and shine, improved muscle tone, higher sustained energy levels, a stronger immune response, and better recovery after illness or surgery.",
      "Vital Balance+ uses dehydrated organ meat in a concentrated, shelf-stable form that is easy to add to any meal. One sachet a day puts back what modern dog food takes out.",
    ],
  },
  {
    slug: "choosing-dog-topper",
    pageTitle: "How to Choose the Right Dog Topper for Your Dog | BioLogica Pets",
    metaDescription:
      "Not every dog needs the same thing. Here's how to choose between Joint Balance+, Vital Balance+, and Gut Balance+ based on your dog's specific needs.",
    heroImage: "https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?w=1200&q=80",
    heroImagePosition: "center 30%",
    category: "Getting Started",
    title: "Not Every Dog Needs the Same Thing. Here's How to Figure Out What Yours Does.",
    content: [
      "The three BioLogica toppers are not interchangeable. They do different things, for different dogs, at different life stages.",
      "## Start with your dog's most obvious issue",
      "If your dog is over 5 years old, slowing down, or showing any signs of joint stiffness, start with Joint Balance+. Boswellia and undenatured type II collagen address the inflammation that causes mobility issues, and the omega-3 coat benefits come as a bonus.",
      "If your dog has recurring digestive problems, has been on antibiotics in the past year, or shows food sensitivities, start with Gut Balance+. Fix the gut first. A lot of other problems including skin, energy, and immunity tend to clear up once the gut is working properly.",
      "If your dog is generally healthy but lacking energy, has a dull coat despite a decent diet, or has been ill recently and needs to rebuild, start with Vital Balance+. The nutrient density of organ meat fills gaps that even a good diet can leave.",
      "## What about using more than one?",
      "The three products target different systems and use different ingredients. There is no overlap and no conflict. A lot of dog parents use all three in rotation.",
      "The pattern that tends to work well: Gut Balance+ three days a week, Joint Balance+ two days a week, Vital Balance+ two days a week.",
      "## A note on expectations",
      "Real food works differently than pharmaceuticals. You will not see a change in 48 hours. What you will see, over 3 to 6 weeks of consistent use, is a dog that moves better, looks better, and seems more like themselves.",
      "That is what we are going for.",
    ],
  },
];
