import React from 'react';
import Link from 'next/link';
import type { Post } from './post-types';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { WATER_MYTHS_BADGE, WATER_MYTHS_BADGE_COLOR } from '@/lib/blog-water-myths';

const h2Style: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '56px 0 18px', lineHeight: 1.3 };
const pStyle: React.CSSProperties = { margin: '0 0 20px', color: '#cbd5e1', lineHeight: 1.85 };
const linkStyle: React.CSSProperties = { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' };

export const EXTRA_POSTS_MYTHS: Record<string, Post> = {
  'alkaline-hydrogen-oxygenated-water': {
    title: "Alkaline, Hydrogen, and Oxygenated Water: Why It's Mostly Marketing",
    excerpt:
      "Alkaline, hydrogen, and oxygenated water show up in grocery coolers and as faucet machines. Most of what you pay for is marketing, not a health upgrade.",
    seo: {
      title: "Alkaline, Hydrogen, and Oxygenated Water Myths",
      description:
        "Alkaline, hydrogen, and oxygenated water show up in grocery coolers and as faucet machines. Most of what you pay for is marketing, not a health upgrade.",
      canonical: 'https://watercheckup.com/blog/alkaline-hydrogen-oxygenated-water',
    },
    ...blogPostDateFields('alkaline-hydrogen-oxygenated-water', '2026-12-17'),
    readTime: "8 min read",
    badge: WATER_MYTHS_BADGE,
    badgeColor: WATER_MYTHS_BADGE_COLOR,
    topPicks: [],
    content: (
      <>
        <p style={pStyle}>
          I get asked about these a lot. Alkaline water, hydrogen water, oxygenated water. They show up in grocery store coolers with fancy labels. There are also machines that promise to turn the water coming out of your kitchen faucet into something healthier than plain old water.
        </p>
        <p style={pStyle}>
          I've been in water treatment for over 30 years, and I've watched plenty of these trends come and go. My honest opinion is that most of what you're paying for here is marketing. Let me walk through each one.
        </p>
        <h2 style={h2Style}>Alkaline water</h2>
        <p style={pStyle}>
          Alkaline water is regular water with a higher pH. Most of it lands somewhere between 8 and 10. It's made by running water through a machine called an ionizer, or it's bottled with minerals added to push the pH up.
        </p>
        <p style={pStyle}>
          The pitch is that your body is too acidic and alkaline water will balance it out. Here's the problem with that. Your stomach is full of acid. We're talking a pH of about 1.5 to 3.5, which is very acidic. When alkaline water hits your stomach, that acid neutralizes it almost right away. By the time anything moves on, your alkaline water looks a lot like any other water.
        </p>
        <p style={pStyle}>
          On top of that, your body already keeps your blood pH in a very tight range. Your kidneys and lungs handle that job around the clock, no matter what you drink. If drinking a bottle of high pH water could actually change your blood pH, that would be a medical problem, not a health benefit.
        </p>
        <p style={pStyle}>
          So what are you really buying? Mostly a pH number. Some people say they like the taste, and that's fine. If you enjoy it, drink it. Just don't pay extra thinking it's doing something special for your health.
        </p>
        <p style={pStyle}>
          And if you really want to make your own high pH alkaline water, you don't need fancy bottles or an expensive machine. Crush up a Tums, which is calcium carbonate, and mix it into your water. Or stir in a little baking soda, which is sodium bicarbonate. Either one will raise the pH for pennies.
        </p>
        <h2 style={h2Style}>Hydrogen water</h2>
        <p style={pStyle}>
          Hydrogen water, sometimes called hydrogenated water, has hydrogen gas dissolved in it. You might see special bottles that make it, or countertop units that bubble hydrogen into your glass.
        </p>
        <p style={pStyle}>
          The science folks are interested in hydrogen because of its antioxidant properties, and I won't say there's nothing to it. But the human studies are still early and small. They haven't come close to proving the big claims you see on the packaging about energy, aging, inflammation, and so on.
        </p>
        <p style={pStyle}>
          There's also a practical problem. Hydrogen is the smallest molecule there is, and it doesn't like staying dissolved in water. Once you open the bottle or pour the glass, that gas starts escaping. Leave it sitting for a while and a lot of it is gone. So even if you believe the early research, you're often drinking far less hydrogen than the label suggests.
        </p>
        <p style={pStyle}>
          And the price is steep for a gas that slips out of the water the minute you open it.
        </p>
        <h2 style={h2Style}>Oxygenated water</h2>
        <p style={pStyle}>
          Oxygenated water has extra oxygen dissolved in it. The idea is that drinking it gives your body more oxygen, which sounds great if you're thinking about workouts or energy.
        </p>
        <p style={pStyle}>
          But you don't get your oxygen from your stomach. You get it from your lungs. Every breath you take brings in far more oxygen than a whole bottle of oxygenated water holds. A full bottle only carries a tiny fraction of what you take in with one normal breath.
        </p>
        <p style={pStyle}>
          And just like hydrogen, oxygen doesn't stay put in water. Once you crack the cap, a good part of it gases off and heads into the air. So by the time you drink it, there's even less than there was when it was bottled.
        </p>
        <h2 style={h2Style}>What about your regular water?</h2>
        <p style={pStyle}>
          I'm not saying plain water is the end of the conversation. If your tap water has something in it you want to deal with, like lead, PFAS, nitrates, or a chlorine taste you can't stand, then treating it makes sense. But that's a different question, and it starts with knowing what's actually in your water.
        </p>
        <p style={pStyle}>
          If you're on city water, you can look up your zip code on <Link href="/" style={linkStyle}>watercheckup.com</Link> and see what your utility reported to the EPA. If you're on a private well, get it tested by a certified lab, since nobody tests a well but you. Once you know what's there, you can decide if you need a filter at all, and if you do, pick one that handles the actual problem.
        </p>
        <p style={pStyle}>
          My advice is simple. Don't spend your money on a pH number or a gas that floats away. Spend it, if you need to, on fixing something real in your water. And if you just like the taste of one of these waters and don't mind paying for it, go ahead and enjoy it. Just know what you're paying for.
        </p>
      </>
    ),
  },
  'magnetic-salt-free-water-softeners': {
    title: "Magnetic and Electronic \"Salt-Free Water Softeners\"",
    excerpt:
      "Clamp-on magnets and electronic descalers promise soft water without salt. They do not remove hardness. Here is how they differ from a real softener.",
    seo: {
      title: "Magnetic and Electronic \"Salt-Free Water Softeners\"",
      description:
        "Clamp-on magnets and electronic descalers promise soft water without salt. They do not remove hardness. Here is how they differ from a real softener.",
      canonical: 'https://watercheckup.com/blog/magnetic-salt-free-water-softeners',
    },
    ...blogPostDateFields('magnetic-salt-free-water-softeners', '2026-12-17'),
    readTime: "8 min read",
    badge: WATER_MYTHS_BADGE,
    badgeColor: WATER_MYTHS_BADGE_COLOR,
    topPicks: [],
    content: (
      <>
        <p style={pStyle}>
          If you've got hard water, you know the signs. White crust on faucets, spots on dishes, soap that won't lather. So when you see a little gadget that clamps onto your pipe and promises to fix all of that without salt, without maintenance, and without taking anything out of your water, it's easy to see why people are tempted.
        </p>
        <p style={pStyle}>
          I've been in water treatment for over 30 years, and I've seen these devices sold under a lot of different names. Magnetic descalers, electronic descalers, salt-free softeners, water conditioners. Some use magnets clamped on the outside of the pipe. Others wrap a coil of wire around the pipe and send an electrical signal through it.
        </p>
        <p style={pStyle}>
          Let me explain what they claim, what a real softener does, and how to tell the difference.
        </p>
        <h2 style={h2Style}>What hard water actually is</h2>
        <p style={pStyle}>
          Hard water is water that picked up calcium and magnesium as it moved through rock and soil. Those minerals are natural, and they're not a health concern. The trouble is what they do in your home. When hard water is heated or dries on a surface, the calcium and magnesium come out of the water and leave that crusty scale behind. Over time, scale can build up inside your water heater, on heating elements, and in pipes and fixtures.
        </p>
        <p style={pStyle}>
          So when we talk about softening water, we're talking about dealing with those hardness minerals.
        </p>
        <h2 style={h2Style}>What a real water softener does</h2>
        <p style={pStyle}>
          A traditional salt-based water softener uses a process called ion exchange. The water flows through a tank filled with resin beads that hold sodium ions. As the hard water passes through, the calcium and magnesium stick to the resin, and the resin lets go of sodium in their place. When the resin fills up, the softener rinses itself with a salt brine and starts over.
        </p>
        <p style={pStyle}>
          The important part is that the hardness minerals are physically removed from the water. That's why soft water feels slippery, lathers easily, and doesn't leave spots. The calcium and magnesium just aren't there anymore.
        </p>
        <h2 style={h2Style}>What magnets and wires claim to do</h2>
        <p style={pStyle}>
          The magnetic and electronic devices work differently, or at least they claim to. They don't remove anything. Instead, the makers say the magnetic field or the electrical signal changes the way the calcium and magnesium behave, so the minerals form tiny crystals that stay suspended in the water instead of sticking to pipes and fixtures.
        </p>
        <p style={pStyle}>
          Notice what that means. Even if the device did exactly what it says, the calcium and magnesium would still be in your water. You'd still have hard water. It might change how some scale forms, but it doesn't give you the soft water you'd get from a real softener.
        </p>
        <h2 style={h2Style}>What happens in the real world</h2>
        <p style={pStyle}>
          The research on these devices is mixed at best. Some lab studies have shown an effect under controlled conditions, but the results in real homes are all over the place. Water chemistry, temperature, flow rate, pipe material, and how the device is installed all seem to matter, and a lot of homeowners who bought one report little or no difference.
        </p>
        <p style={pStyle}>
          I'm not going to say every one of these devices does nothing every time. But I've talked to plenty of people who spent good money on a clamp-on magnet and still had the same scale on their faucets a few months later. When a product's results depend on so many things going just right, that's a gamble I'd be careful about.
        </p>
        <h2 style={h2Style}>Salt-free isn't always a magnet</h2>
        <p style={pStyle}>
          One thing to watch for is the word "salt-free." Some salt-free conditioners use a material called TAC, or template assisted crystallization, which is a media the water actually flows through. Those are different from a magnet or a wire wrapped around a pipe. They still don't remove hardness, so you won't get true soft water, but they're a different technology and worth understanding separately before you compare anything.
        </p>
        <h2 style={h2Style}>How to know if you even need a softener</h2>
        <p style={pStyle}>
          Before you buy anything, find out how hard your water really is. Water hardness is measured in grains per gallon or milligrams per liter. A simple hardness test strip or kit will give you a rough idea, and a lab test will tell you exactly.
        </p>
        <p style={pStyle}>
          If you're on city water, you can also look up your zip code on <Link href="/" style={linkStyle}>watercheckup.com</Link> and see what your utility reported. If you're on a well, a certified lab test is the way to go, and it can check for iron and manganese too, which often show up with hardness and can affect which treatment makes sense.
        </p>
        <p style={pStyle}>
          If your water is only slightly hard, you may not need a softener at all. If it's very hard and you're tired of scale and spots, a real ion exchange softener is the proven way to remove those minerals.
        </p>
        <p style={pStyle}>
          My advice is to know your hardness number first, understand what a product actually does to your water, and don't pay for a promise that a magnet or a wire will turn hard water soft.
        </p>
      </>
    ),
  },
  'structured-living-hexagonal-water': {
    title: "Structured, Hexagonal, and \"Living\" Water",
    excerpt:
      "Structured, hexagonal, and living water claim to rearrange molecules for better hydration. Liquid water does not hold a structure like that.",
    seo: {
      title: "Structured, Hexagonal, and \"Living\" Water",
      description:
        "Structured, hexagonal, and living water claim to rearrange molecules for better hydration. Liquid water does not hold a structure like that.",
      canonical: 'https://watercheckup.com/blog/structured-living-hexagonal-water',
    },
    ...blogPostDateFields('structured-living-hexagonal-water', '2026-12-17'),
    readTime: "7 min read",
    badge: WATER_MYTHS_BADGE,
    badgeColor: WATER_MYTHS_BADGE_COLOR,
    topPicks: [],
    content: (
      <>
        <p style={pStyle}>
          Every so often a new water trend comes along with a scientific-sounding name. Structured water. Hexagonal water. Living water. Energized water. Clustered water. The names change, but the idea behind them is pretty much the same.
        </p>
        <p style={pStyle}>
          The claim goes like this. Regular water is made up of molecules that are jumbled or clumped together in big clusters. If you swirl the water, run it through a vortex, pass it over magnets, or put it through a special device, the molecules supposedly rearrange into smaller, neatly organized "hexagonal" clusters. That restructured water, the pitch says, gets into your cells more easily and hydrates you better than plain water.
        </p>
        <p style={pStyle}>
          I've been in water treatment for over 30 years, and I've heard this one in a lot of different forms. Some of these products are pitchers or bottles. Some are devices you install on your plumbing. Some are sold with pictures of pretty ice crystals that are supposed to prove the water changed. Let me explain why the science doesn't back this up.
        </p>
        <h2 style={h2Style}>Water molecules don't hold still</h2>
        <p style={pStyle}>
          Water is H2O, two hydrogen atoms and one oxygen atom. In liquid water, those molecules are attracted to each other through something called hydrogen bonds. That's true, and it's a real part of chemistry.
        </p>
        <p style={pStyle}>
          But here's the catch. Those hydrogen bonds are constantly breaking and forming again. We're talking about time spans measured in picoseconds, which are trillionths of a second. The molecules are always moving, bumping, and swapping partners. Any arrangement that forms is gone almost instantly and replaced by another one.
        </p>
        <p style={pStyle}>
          So even if a device did manage to nudge water molecules into some special pattern, that pattern wouldn't last once the water left the device. Liquid water just doesn't hold a shape long enough to carry a "structure" with it.
        </p>
        <h2 style={h2Style}>Water has no memory</h2>
        <p style={pStyle}>
          You'll sometimes hear the claim that water "remembers" what happened to it. That it keeps the structure it was given, or holds on to information from things it touched. This is where structured water ideas start to overlap with things like homeopathy.
        </p>
        <p style={pStyle}>
          There's no good scientific evidence that liquid water has a memory like that. Because the bonds rearrange so fast, whatever happened to the water a moment ago is gone. Once it leaves the vortex, the magnet, or the swirling chamber, it's just water again.
        </p>
        <h2 style={h2Style}>What about the crystal pictures?</h2>
        <p style={pStyle}>
          Some sellers show photos of frozen water crystals. One picture shows a beautiful, symmetrical snowflake shape, and the other shows a messy, lopsided blob. The pretty one is labeled structured or healthy water, and the ugly one is labeled tap water.
        </p>
        <p style={pStyle}>
          The problem is that ice crystal shapes depend on a lot of things, like temperature, how fast the water froze, impurities, and the surface it froze on. A nice crystal doesn't prove the water was better for you, and a messy one doesn't prove it was worse. It's a striking picture, but it isn't evidence of a health benefit.
        </p>
        <h2 style={h2Style}>Does it hydrate you better?</h2>
        <p style={pStyle}>
          The claims about better hydration or easier absorption into cells haven't been backed up by solid research. Your body is very good at absorbing water. When you drink water, it moves through your digestive system and into your bloodstream just fine, whether it was swirled, magnetized, or poured straight from the tap.
        </p>
        <p style={pStyle}>
          If a structured water product happens to include a filter that improves taste, that's a separate thing. The filter may be doing real work on chlorine or sediment. The "structuring" part is what's being sold on top of it.
        </p>
        <h2 style={h2Style}>What actually matters</h2>
        <p style={pStyle}>
          If you're wondering whether your water is good to drink, the answer isn't in how the molecules are arranged. It's in what's dissolved in the water.
        </p>
        <p style={pStyle}>
          If you're on city water, look up your zip code on <Link href="/" style={linkStyle}>watercheckup.com</Link> and see what your utility reported to the EPA. If something like lead, PFAS, or nitrates shows up over a limit, then a filter designed for that problem is worth looking at. If you're on a private well, have it tested by a certified lab, because well water can change and nobody checks it for you.
        </p>
        <p style={pStyle}>
          My take is simple. Drink water you enjoy, stay hydrated, and if you want to improve your water, put your money toward dealing with something that's actually in it. A vortex or a magnet isn't going to change what your water is made of.
        </p>
      </>
    ),
  },
  'does-reverse-osmosis-strip-minerals-from-your-body': {
    title: "Does Reverse Osmosis Strip Minerals From Your Body?",
    excerpt:
      "Sales pitches say RO water is dead water that leaches minerals from your body. Your minerals come from food, and the extra cartridge is usually an add-on sale.",
    seo: {
      title: "Does Reverse Osmosis Strip Minerals From Your Body?",
      description:
        "Sales pitches say RO water is dead water that leaches minerals from your body. Your minerals come from food, and the extra cartridge is usually an add-on sale.",
      canonical: 'https://watercheckup.com/blog/does-reverse-osmosis-strip-minerals-from-your-body',
    },
    ...blogPostDateFields('does-reverse-osmosis-strip-minerals-from-your-body', '2026-12-17'),
    readTime: "7 min read",
    badge: WATER_MYTHS_BADGE,
    badgeColor: WATER_MYTHS_BADGE_COLOR,
    topPicks: [],
    content: (
      <>
        <p style={pStyle}>
          If you've shopped for a reverse osmosis system, you've probably heard this one. Someone tells you that RO water is "dead" water, that it's so pure it pulls minerals out of your body, and that drinking it will leach calcium from your bones. Then, usually in the same conversation, they offer to sell you a remineralization cartridge or an alkaline stage to fix the problem.
        </p>
        <p style={pStyle}>
          I've been in water treatment for over 30 years, and I've heard this pitch more times than I can count. It's one of the most common scare tactics in the business, and it's mostly used to sell add-ons. Let's look at where it falls apart.
        </p>
        <h2 style={h2Style}>What reverse osmosis actually does</h2>
        <p style={pStyle}>
          Reverse osmosis pushes water through a very fine membrane. The membrane lets water molecules through and holds back a large share of dissolved contaminants. That's why RO is so popular for things like lead, arsenic, nitrates, and PFAS. It's also good at reducing fluoride. A typical under-sink RO system sends about 1 to 3 gallons of water down the drain for every gallon it filters, depending on the system and your water pressure.
        </p>
        <p style={pStyle}>
          Because the membrane is so fine, RO also reduces the natural minerals in the water, like calcium and magnesium. That's where the scare story starts. The claim is that because the water has fewer minerals, it will pull minerals out of you to make up the difference.
        </p>
        <h2 style={h2Style}>Your body doesn't work that way</h2>
        <p style={pStyle}>
          Your body keeps the mineral levels in your blood and tissues tightly controlled. It doesn't let water passing through your gut strip calcium out of your bones. Minerals move in and out of your body in a regulated way, and drinking water with fewer minerals doesn't flip that around.
        </p>
        <p style={pStyle}>
          The other big piece people miss is where your minerals actually come from. The overwhelming majority of the calcium, magnesium, potassium, and other minerals you get each day comes from food. Dairy, leafy greens, nuts, beans, whole grains, fish, and plenty of other foods supply far more than your drinking water ever does. Even hard tap water, which is high in calcium and magnesium, is a small contributor compared to what you eat.
        </p>
        <p style={pStyle}>
          So if you're eating a reasonably normal diet, drinking RO water isn't going to leave you short on minerals.
        </p>
        <h2 style={h2Style}>Where the scare comes from</h2>
        <p style={pStyle}>
          A lot of this traces back to older claims and sales training that got passed around in the water industry. Some of it points to places where people drank very low-mineral water for a long time and had certain health outcomes, but those situations involved diets, environments, and overall conditions that don't match a typical American household with a normal diet.
        </p>
        <p style={pStyle}>
          Salespeople picked up the scary version because it works. If you can convince someone that the water they're about to buy is going to harm them, it's much easier to sell them something extra to fix it.
        </p>
        <h2 style={h2Style}>About those add-on stages</h2>
        <p style={pStyle}>
          Many RO systems are sold with an extra remineralization or alkaline cartridge after the membrane. These add a small amount of minerals back into the water, or raise the pH.
        </p>
        <p style={pStyle}>
          You don't need them to protect your health. You're getting your minerals from your food. If a system comes with one, that's fine, but I wouldn't pay extra for it, and I wouldn't choose a system based on it. The part that matters is the membrane and the filters doing the actual contaminant reduction.
        </p>
        <h2 style={h2Style}>When RO makes sense</h2>
        <p style={pStyle}>
          RO is a good fit when your water has something in it you want to reduce, and RO is one of the better tools for that job. It's not something everyone needs.
        </p>
        <p style={pStyle}>
          Start by finding out what's in your water. If you're on city water, look up your zip code on <Link href="/" style={linkStyle}>watercheckup.com</Link> and see what your utility reported to the EPA. If you're on a private well, have it tested by a certified lab, since wells can have arsenic, nitrates, or other issues that don't show up unless you check. If your water meets EPA limits and you have no particular concerns, you may not need RO at all.
        </p>
        <p style={pStyle}>
          If you do decide on RO, judge it on how well it handles the contaminants you're concerned about, how easy it is to maintain, and how often the filters need changing.
        </p>
        <p style={pStyle}>
          My advice is to ignore the scare stories. RO water isn't pulling minerals out of your body, and you don't need to buy an extra stage to put them back. Find out what's in your water, and if RO is the right tool for it, pick a solid system and don't let anyone scare you into extras.
        </p>
      </>
    ),
  },
  'door-to-door-electrolyzer-trick': {
    title: "The Door-to-Door Electrolyzer Trick: Why Your Tap Water Turned Brown",
    excerpt:
      "A door-to-door demo turns tap water brown with metal rods. The sludge comes from the rods, not from contaminants in your glass.",
    seo: {
      title: "Door-to-Door Electrolyzer Trick: Why Tap Water Turns Brown",
      description:
        "A door-to-door demo turns tap water brown with metal rods. The sludge comes from the rods, not from contaminants in your glass.",
      canonical: 'https://watercheckup.com/blog/door-to-door-electrolyzer-trick',
    },
    ...blogPostDateFields('door-to-door-electrolyzer-trick', '2026-12-17'),
    readTime: "7 min read",
    badge: WATER_MYTHS_BADGE,
    badgeColor: WATER_MYTHS_BADGE_COLOR,
    topPicks: [],
    content: (
      <>
        <p style={pStyle}>
          This is one of the oldest tricks in the water treatment sales business, and it's still going around. A salesperson knocks on your door, offers a free water test, and asks for two glasses. One gets filled from your kitchen tap. The other is filled with bottled, distilled, or reverse osmosis water that the salesperson brought along.
        </p>
        <p style={pStyle}>
          Then they put a small device with two metal rods into the glass of tap water and plug it in. Within a minute or two, the water starts to cloud up. It turns yellow, then brown, sometimes greenish, and a nasty-looking sludge forms and floats to the top. Then they do the same thing with the other glass, and that water stays mostly clear.
        </p>
        <p style={pStyle}>
          The message is pretty clear, even if they don't say it outright. Look at all that junk in your water. Look how clean this other water is. Now let me tell you about a system that will fix it.
        </p>
        <p style={pStyle}>
          I've been in water treatment for over 30 years, and I've seen this demo used on a lot of homeowners. Let me tell you what's really happening in that glass.
        </p>
        <h2 style={h2Style}>What the device is</h2>
        <p style={pStyle}>
          The device is usually called a precipitator or an electrolyzer. It's a simple gadget with two metal rods, often made of iron or aluminum, connected to a power source.
        </p>
        <p style={pStyle}>
          When you put the rods in water and run electricity through them, a process called electrolysis happens. The electric current causes the metal rods to corrode. Tiny bits of the metal break off and react with the water, forming metal oxides and hydroxides. Those are what you see as the colored cloud and sludge.
        </p>
        <p style={pStyle}>
          In other words, the brown stuff isn't coming out of your water. It's coming off the rods.
        </p>
        <h2 style={h2Style}>Why the tap water turns brown and the other glass doesn't</h2>
        <p style={pStyle}>
          The key is conductivity. Electricity needs something dissolved in the water to carry the current, and the minerals normally found in tap water, like calcium, magnesium, sodium, and others, do exactly that. They're ordinary minerals, and they're harmless.
        </p>
        <p style={pStyle}>
          Distilled water and reverse osmosis water have had most of those dissolved minerals removed. Without them, the water doesn't conduct electricity well, so the rods corrode much more slowly, and the water stays clearer.
        </p>
        <p style={pStyle}>
          So the comparison isn't showing dirty water versus clean water. It's showing mineral-containing water versus low-mineral water. Any tap water with normal minerals would turn brown in that demo, and so would plenty of bottled spring water.
        </p>
        <h2 style={h2Style}>What the sludge actually is</h2>
        <p style={pStyle}>
          The brown, orange, or green color depends mostly on what the rods are made of. Iron rods tend to produce rust-colored brown and orange. Aluminum rods can produce lighter or greenish material. None of those colors tell you anything about contaminants in your water.
        </p>
        <p style={pStyle}>
          The demo doesn't test for lead, PFAS, nitrates, arsenic, bacteria, or anything else you might actually care about. It isn't a lab test, and it doesn't measure anything specific. It's a show.
        </p>
        <h2 style={h2Style}>Why it works so well</h2>
        <p style={pStyle}>
          It's effective because it's visual and it happens right in front of you in your own kitchen. Seeing your tap water turn into brown sludge is unsettling, and that's the point. It creates a feeling that something is badly wrong, and then the salesperson offers the solution.
        </p>
        <p style={pStyle}>
          I'm not saying every door-to-door water salesperson is dishonest, or that every system they sell is bad. Some people end up with decent equipment. But a demo designed to scare you isn't a good way to start that decision.
        </p>
        <h2 style={h2Style}>What to do instead</h2>
        <p style={pStyle}>
          If someone does this demo in your home, it's fine to thank them and take some time. Don't sign anything that day. Get the details in writing and compare.
        </p>
        <p style={pStyle}>
          Then find out what's actually in your water. If you're on city water, look up your zip code on <Link href="/" style={linkStyle}>watercheckup.com</Link> and see what your utility reported to the EPA. That tells you what was detected and how it compares to the limits. If you're on a private well, have a certified lab test it.
        </p>
        <p style={pStyle}>
          Once you know what's there, you can decide whether you need treatment at all, and if you do, what kind. If your water meets EPA limits and you're happy with the taste, you may not need anything.
        </p>
        <p style={pStyle}>
          My advice is to remember that the brown sludge came from the metal rods, not from your water. A real decision about your water should start with real test results, not a kitchen table demonstration.
        </p>
      </>
    ),
  },
  'why-boiling-water-doesnt-fix-every-water-problem': {
    title: "Why Boiling Water Doesn't Fix Every Water Problem",
    excerpt:
      "Boiling kills germs and is the right move during a boil-water advisory. It does not remove lead, nitrates, arsenic, PFAS, or hardness.",
    seo: {
      title: "Why Boiling Water Doesn't Fix Every Water Problem",
      description:
        "Boiling kills germs and is the right move during a boil-water advisory. It does not remove lead, nitrates, arsenic, PFAS, or hardness.",
      canonical: 'https://watercheckup.com/blog/why-boiling-water-doesnt-fix-every-water-problem',
    },
    ...blogPostDateFields('why-boiling-water-doesnt-fix-every-water-problem', '2026-12-17'),
    readTime: "7 min read",
    badge: WATER_MYTHS_BADGE,
    badgeColor: WATER_MYTHS_BADGE_COLOR,
    topPicks: [],
    content: (
      <>
        <p style={pStyle}>
          Boiling water is one of the first things most of us think of when we hear there's a problem with the water. It feels like the natural fix. Heat it up, kill whatever's in it, and you're good to go.
        </p>
        <p style={pStyle}>
          And for some problems, that's exactly right. But boiling only handles certain things, and for others it does nothing at all. In some cases it can actually make the water a little worse. I've been in water treatment for over 30 years, and this is one of the misunderstandings I run into most often.
        </p>
        <h2 style={h2Style}>What boiling does well</h2>
        <p style={pStyle}>
          Boiling is very good at dealing with germs. Bacteria, viruses, and parasites can't survive a rolling boil. That's why health officials issue boil-water advisories when there's a concern about germs in the water supply, like after a water main break, flooding, a loss of pressure, or a problem at the treatment plant.
        </p>
        <p style={pStyle}>
          When you're under a boil-water advisory, bring the water to a full rolling boil and keep it there for at least one minute. At elevations above 6,500 feet, boil for three minutes. Let it cool, and store it in a clean, covered container. If the water is cloudy, filter it through a clean cloth or coffee filter, or let it settle, before boiling.
        </p>
        <p style={pStyle}>
          For those situations, boiling is simple, cheap, and it works.
        </p>
        <h2 style={h2Style}>What boiling doesn't remove</h2>
        <p style={pStyle}>
          Boiling doesn't remove things that are dissolved in the water. Lead, nitrates, arsenic, PFAS, and hardness minerals like calcium and magnesium stay in the water when you boil it. Heat doesn't break them down or make them disappear.
        </p>
        <p style={pStyle}>
          The same goes for most chemicals that end up in water. Boiling won't take them out.
        </p>
        <p style={pStyle}>
          So if your concern is lead from old pipes, nitrates in well water, or PFAS, boiling isn't the answer. It might make you feel like you did something, but the contaminant is still there.
        </p>
        <h2 style={h2Style}>Boiling can concentrate some contaminants</h2>
        <p style={pStyle}>
          Here's the part a lot of people don't realize. When water boils, some of it turns into steam and leaves the pot. The steam is just water. Whatever was dissolved in the water stays behind in the pot.
        </p>
        <p style={pStyle}>
          That means as the water level drops, the dissolved contaminants get slightly more concentrated in what's left. If you boil a pot for a long time, or keep a kettle going and top it off and boil it again and again, you're left with a little less water holding the same amount of lead, nitrates, or arsenic.
        </p>
        <p style={pStyle}>
          The effect from one short boil is small, but it's worth knowing. Boiling isn't just useless for these contaminants, it can nudge them in the wrong direction.
        </p>
        <h2 style={h2Style}>Nitrates and babies</h2>
        <p style={pStyle}>
          Nitrates deserve a special mention. High nitrate levels are a concern for infants, because nitrates can interfere with how a baby's blood carries oxygen. If you're making baby formula with well water, don't assume boiling takes care of nitrates. Boiling won't reduce them, and it can concentrate them. If you're on a well, have it tested for nitrates by a certified lab, especially if there's a baby in the house.
        </p>
        <h2 style={h2Style}>What to do for each kind of problem</h2>
        <p style={pStyle}>
          It helps to think about water problems in two groups.
        </p>
        <p style={pStyle}>
          The first group is germs. For bacteria, viruses, and parasites, boiling works, and so do disinfection methods like UV light or chlorine when used properly.
        </p>
        <p style={pStyle}>
          The second group is dissolved contaminants like lead, nitrates, arsenic, PFAS, and hardness. For these, you need treatment designed to remove them. Depending on the contaminant, that might be reverse osmosis, a filter certified for that specific contaminant, an ion exchange system, or another approach that fits the problem.
        </p>
        <h2 style={h2Style}>Start by knowing what's in your water</h2>
        <p style={pStyle}>
          The right fix depends on what's actually in your water. If you're on city water, look up your zip code on <Link href="/" style={linkStyle}>watercheckup.com</Link> and see what your utility reported to the EPA. Your utility also sends out notices if there's a boil-water advisory or another issue. If you're on a private well, have it tested by a certified lab, because nobody tests a private well unless you do.
        </p>
        <p style={pStyle}>
          If your water meets EPA limits and there's no advisory, you don't need to boil it. And if there is something you want to reduce, pick a treatment that actually handles it.
        </p>
        <p style={pStyle}>
          My advice is to keep boiling in your back pocket for germs and advisories, where it's a great tool. Just don't count on it to fix everything else.
        </p>
      </>
    ),
  },
  'what-a-basic-carbon-pitcher-actually-removes': {
    title: "What a Basic Carbon Pitcher Actually Removes (And What It Doesn't)",
    excerpt:
      "A basic carbon pitcher is good for chlorine taste and odor. It is not a catch-all for lead, PFAS, arsenic, nitrates, or bacteria.",
    seo: {
      title: "What a Basic Carbon Pitcher Removes (And What It Doesn't)",
      description:
        "A basic carbon pitcher is good for chlorine taste and odor. It is not a catch-all for lead, PFAS, arsenic, nitrates, or bacteria.",
      canonical: 'https://watercheckup.com/blog/what-a-basic-carbon-pitcher-actually-removes',
    },
    ...blogPostDateFields('what-a-basic-carbon-pitcher-actually-removes', '2026-12-17'),
    readTime: "7 min read",
    badge: WATER_MYTHS_BADGE,
    badgeColor: WATER_MYTHS_BADGE_COLOR,
    topPicks: [],
    content: (
      <>
        <p style={pStyle}>
          Pitcher filters are everywhere. They're cheap, they fit in the fridge door, and they make tap water taste better. For a lot of people, a pitcher is the first filter they ever buy, and often the only one.
        </p>
        <p style={pStyle}>
          There's nothing wrong with that. A basic carbon pitcher can be a perfectly good choice for what it's designed to do. The trouble starts when people assume that any pitcher on the shelf will take care of everything in their water. I've been in water treatment for over 30 years, and I've talked to plenty of folks who bought a pitcher thinking it handled lead or PFAS, when the one they picked wasn't made for that.
        </p>
        <h2 style={h2Style}>What activated carbon does</h2>
        <p style={pStyle}>
          Most basic pitcher filters use activated carbon, sometimes along with an ion exchange resin. Activated carbon has a huge amount of surface area full of tiny pores, and certain chemicals stick to it as water passes through.
        </p>
        <p style={pStyle}>
          Carbon is especially good at grabbing chlorine, which is what most city water systems use to disinfect. That's why a pitcher can make tap water taste and smell so much better. If your water has a chlorine taste, a basic carbon pitcher will usually take care of it.
        </p>
        <p style={pStyle}>
          Many pitchers also reduce some other things, like certain metals, depending on the filter design. Some include resin that helps with copper or other metals. But every filter is different, and you can't assume one pitcher's performance applies to another.
        </p>
        <h2 style={h2Style}>Where people get tripped up</h2>
        <p style={pStyle}>
          The common assumption is that "filtered" means everything is gone. But a standard carbon pitcher generally isn't designed to remove things like arsenic, nitrates, fluoride, or bacteria. And for lead and PFAS, it depends entirely on the specific filter.
        </p>
        <p style={pStyle}>
          Some pitcher filters are certified to reduce lead. Some are certified to reduce certain PFAS compounds. Many basic ones aren't certified for either. Two pitchers can look almost identical on the shelf and do very different jobs.
        </p>
        <p style={pStyle}>
          That's why the label and the certification matter more than the brand name or the price.
        </p>
        <h2 style={h2Style}>How to read the certifications</h2>
        <p style={pStyle}>
          Look for NSF/ANSI certifications on the box or the manufacturer's website. NSF is an independent organization that tests and certifies filters. The standard number tells you what was tested.
        </p>
        <p style={pStyle}>
          NSF/ANSI 42 covers aesthetic effects like chlorine taste and odor. Most basic pitchers carry this one. NSF/ANSI 53 covers health-related contaminants, and it's where you'll find certifications for things like lead, if the filter was tested and certified for it. NSF/ANSI 401 covers some emerging compounds. PFAS reduction has its own certifications under NSF/ANSI 53 and NSF/ANSI 58, depending on the type of system.
        </p>
        <p style={pStyle}>
          The key is to check which specific contaminants a filter is certified to reduce. A filter certified under 53 for one contaminant isn't necessarily certified for another. The certification listing will spell out exactly what was tested.
        </p>
        <h2 style={h2Style}>Match the filter to your water</h2>
        <p style={pStyle}>
          Before you decide what filter you need, find out what's in your water. If you're on city water, look up your zip code on <Link href="/" style={linkStyle}>watercheckup.com</Link> and see what your utility reported to the EPA. You can also check your utility's annual water quality report. If you're on a private well, have it tested by a certified lab, since wells can have bacteria, nitrates, or arsenic that city water systems test for regularly.
        </p>
        <p style={pStyle}>
          Once you know what's there, you can match the filter to the problem. If your water meets EPA limits and your only complaint is chlorine taste, a basic carbon pitcher may be all you want. If lead or PFAS is a concern, look for a filter certified for that specific contaminant, whether that's a pitcher, a faucet filter, or an under-sink system like reverse osmosis.
        </p>
        <h2 style={h2Style}>Don't forget to change the filter</h2>
        <p style={pStyle}>
          One more thing that gets overlooked. A pitcher filter only works well if you replace it on schedule. As the carbon fills up, it becomes less effective, and an old filter can stop doing its job. Follow the manufacturer's replacement schedule, and if the water starts tasting like chlorine again, that's a good sign it's time for a new one.
        </p>
        <p style={pStyle}>
          My advice is simple. A basic carbon pitcher is a good tool for taste and odor, and that's a fair reason to own one. Just don't assume it handles everything. Check the certifications, find out what's in your water, and pick a filter that matches.
        </p>
      </>
    ),
  },
};

