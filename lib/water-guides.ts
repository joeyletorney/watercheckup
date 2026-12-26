const emergency = 'https://www.cdc.gov/water-emergency/about/';
export const sources = {
  storage: ['CDC guidance on emergency storage', emergency + 'how-to-create-and-store-an-emergency-water-supply.html'],
  finding: ['CDC guide to emergency water sources', emergency + 'how-to-find-clean-water-in-an-emergency.html'],
  treatment: ['CDC emergency water treatment instructions', emergency + 'index.html'],
  notices: ['CDC guide to drinking water advisories', emergency + 'drinking-water-advisories-an-overview.html'],
  weight: ['USGS water weight and volume', 'https://www.usgs.gov/water-science-school/science/a-million-gallons-water-how-much-it'],
  pets: ['Texas Ready emergency planning for pets', 'https://www.texasready.gov/make-a-plan/special-planning-needs/pets.html'],
  heat: ['FEMA and American Red Cross emergency guide (PDF)', 'https://www.cms.gov/medicare/provider-enrollment-and-certification/surveycertemergprep/downloads/fema-food-water-guidance-for-preparedness.pdf'],
  rain: ['CDC rainwater collection guidance', 'https://www.cdc.gov/drinking-water/about/collecting-rainwater-and-your-health-an-overview.html'],
  salt: ['NOAA explanation of seawater and dehydration', 'https://oceanservice.noaa.gov/facts/drinksw.html'],
  desalination: ['USGS guide to desalination', 'https://www.usgs.gov/water-science-school/science/desalination'],
  snow: ['CDC winter storm guidance', 'https://www.cdc.gov/winter-weather/safety/stay-safe-during-after-a-winter-storm-safety.html'],
  filters: ['CDC guide to portable water treatment', 'https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html'],
  outage: ['Ohio Department of Health on private systems during outages', 'https://odh.ohio.gov/know-our-programs/private-water-systems-program/media/power-outages'],
  well: ['CDC well inspections and disinfection after emergencies', emergency + 'how-to-disinfect-wells-after-an-emergency.html'],
  flush: ['Massachusetts instructions after a boil order', 'https://www.mass.gov/guides/drinking-water-boil-orders-and-public-health-orders'],
} as const;

export const groups = ['Plan your supply', 'Check a water source', 'Handle an outage or advisory'] as const;

type Guide = {
  slug: string;
  group: typeof groups[number];
  title: string;
  answer: string;
  sections: [heading: string, body: string][];
  references: (keyof typeof sources)[];
};

export const waterGuides: Guide[] = [
  {
    slug: 'how-much-emergency-water', group: groups[0],
    title: 'How much emergency water does my family need?',
    answer: 'For four people, start with 12 gallons for three days. Aim for 56 gallons for two weeks if you have room. Add extra for pets, heat and special needs.',
    sections: [
      ['Count the people sleeping here tonight', 'The CDC starting point is at least one US gallon per person per day for drinking, cooking and basic hygiene. Include children and guests. People who are sick or pregnant may need more. Plan separately for flushing toilets.'],
      ['Read the fine print on the case', 'A case of 24 bottles at 16.9 fluid ounces each holds 405.6 ounces. Divide by 128 and you get about 3.17 gallons. For four people starting from zero, that’s four cases for three days, nine for a week or 18 for two weeks. A case of smaller bottles changes every answer.'],
      ['Subtract what you already have', 'If you have three of those cases, you’re about 2½ gallons short of a three-day supply for four. Three sealed gallon jugs close the gap. You can tackle the second week later.'],
    ],
    references: ['storage'],
  },
  {
    slug: 'how-long-can-you-store-tap-water', group: groups[0],
    title: 'How long can you store tap water?',
    answer: 'Replace water you fill yourself every six months. Start with clean drinking water and a clean, sanitized, food-grade container that closes tightly.',
    sections: [
      ['Start with the jug', 'Choose a sturdy container made for drinking water. A narrow opening helps keep hands out. Never reuse something that held pesticides, fuel or other toxic chemicals. Wash, rinse and follow the CDC sanitizing instructions linked below before filling.'],
      ['Write two dates on the side', 'If you fill a jug on April 1, label it “Drinking water · Filled April 1 · Replace October 1.” Add the year. Put the same reminder in your calendar so the jug in the back of the closet gets checked too.'],
      ['Protect the water between refills', 'Store it in a cool spot out of sunlight, away from gasoline and chemicals. Pour water out instead of dipping a cup in. If your refill reminder comes during an advisory, wait until officials confirm the tap water is drinkable before replenishing your supply.'],
    ],
    references: ['storage', 'notices'],
  },
  {
    slug: 'does-bottled-water-expire', group: groups[0],
    title: 'Does bottled water expire?',
    answer: 'Follow the expiration date on commercially bottled water. The CDC’s six-month replacement schedule applies to water you bottle yourself.',
    sections: [
      ['What does the stamp mean?', 'Check the bottle as well as the plastic wrap. A lot code, bottling date and expiration date are different things. If you can’t tell which one you’re looking at, photograph the code and ask the bottler. Keep a supply with known dates for emergencies.'],
      ['Check where the case has been', 'An intact date stamp tells you nothing about a broken seal or time spent next to leaking gasoline. Store unopened water indoors, out of direct sunlight, away from fuels and chemicals. Set aside any suspect bottles and use a verified drinking water source.'],
      ['Rotate one case at a time', 'Write the earliest expiration date on the visible end of the case. Move older, intact bottles into everyday use before that date and put fresh cases behind them. Keep a running count so you don’t accidentally drink through your emergency reserve.'],
    ],
    references: ['storage', 'finding'],
  },
  {
    slug: 'apartment-water-storage', group: groups[0],
    title: 'Where can I store water in a small apartment?',
    answer: 'Two people need at least six gallons for three days. Try three one-gallon jugs in each of two cool, accessible indoor spots.',
    sections: [
      ['Make a six-gallon floor plan', 'Measure the base of a hall closet and a low pantry space. Keep jugs upright, away from cleaning products and heat. Leave doors, exits and walking paths clear. A shallow tray can help you spot a small leak. Write down both locations for anyone sharing the apartment.'],
      ['Do a lifting test', 'A gallon of water weighs about 8.34 pounds. A five-gallon jug weighs almost 42 pounds before you add the container. If someone has trouble lifting a gallon to the counter, try smaller bottles. Count the ounces so the household total stays the same.'],
      ['Plan for a stopped elevator', 'Ask management where emergency notices will be posted and how water will be distributed during a power failure. Arrange help with stairs in advance. Once you have three days covered, add what you can toward two weeks.'],
    ],
    references: ['storage', 'weight'],
  },
  {
    slug: 'emergency-water-for-pets', group: groups[0],
    title: 'How much emergency water should I store for pets?',
    answer: 'For each dog or cat, the calculator adds one gallon per day to your emergency stash. Texas Ready uses that amount as a starting reserve per animal.',
    sections: [
      ['Count the bowls in your kitchen', 'Two people and a cat need nine gallons for three days under this plan. That’s six gallons for the people and three extra for the cat. Add a visiting dog and the total rises to 12.'],
      ['Separate storage from drinking needs', 'The allowance helps you stock up. It doesn’t tell you how much to make an animal drink. Account for spills, cleaning bowls, hot weather and large animals. Ask your veterinarian about individual medical or dietary needs.'],
      ['Pack for the first night away', 'Keep a portable bowl and some sealed water with the carrier or leash. During a boil advisory use commercially bottled water or properly boiled and cooled water for pets. If the notice says “do not drink” or “do not use,” switch to bottled water and follow local instructions.'],
    ],
    references: ['pets', 'storage', 'notices'],
  },
  {
    slug: 'signs-of-contaminated-stored-water', group: groups[1],
    title: 'How can I tell if stored water has gone bad?',
    answer: 'A clear glass can still contain germs or chemicals. Check the source, container and storage history. Never taste questionable water to test it.',
    sections: [
      ['Start at the cap', 'Look for a broken seal, a loose lid, cracks, leaks or flood damage. If you spot a problem, set the container aside. If a bottle has an unusual odor or color, switch to unopened bottled water. Normal appearance alone can’t rule out contamination.'],
      ['Ask who filled it and when', 'An unlabeled jug in a garage might have held anything. Skip it. For a jug filled at home, verify that the water was suitable for drinking when collected and that the container was sanitized. Replace self-filled water every six months and follow dates on commercial bottles.'],
      ['Know when boiling won’t help', 'If fuel or toxic chemicals might be involved, don’t try to rescue the water by boiling or disinfecting it. Use sealed, uncontaminated bottled water and contact the local health department about alternative sources.'],
    ],
    references: ['finding', 'storage', 'treatment'],
  },
  {
    slug: 'can-you-drink-pool-water', group: groups[1],
    title: 'Can you drink pool water in an emergency?',
    answer: 'No. Keep swimming pools and hot tubs out of your drinking supply. A full pool still leaves a family of four needing at least 12 gallons of drinking water for three days.',
    sections: [
      ['Why the chlorine reading isn’t enough', 'A pool test kit checks conditions for swimming. It cannot establish that every chemical and germ in the water is within drinking water limits. Boiling can kill germs but leaves many chemical hazards behind. A camping filter is no guarantee either.'],
      ['Keep the buckets separate', 'The CDC lists pools as possible sources for cleaning and hygiene. Follow local restrictions and avoid any pool affected by floodwater or chemical contamination. Label utility buckets “Do not drink” and keep them away from food, pets and drinking containers.'],
      ['Look in the freezer', 'Ice cubes made with clean drinking water before the problem began may provide a small backup if they stayed uncontaminated. Melt them in a clean, covered container. If you’re unsure when the ice was made, use sealed bottled water instead.'],
    ],
    references: ['finding', 'treatment', 'storage'],
  },
  {
    slug: 'water-heater-emergency-water', group: groups[1],
    title: 'Can I drink water from my water heater in an emergency?',
    answer: 'A household hot-water tank can sometimes provide backup water. A radiator or boiler circuit is off limits. Check local water advisories before using any tank.',
    sections: [
      ['Identify your system before a storm', 'Ask a plumber to show you which tank supplies your faucets. A tankless heater has no large stored reserve. If the labels are missing or two tanks look alike, don’t guess. Take a photo of the model number and save the manufacturer’s instructions.'],
      ['Check what entered the tank', 'The tank refills as you use hot water. If contaminated water could have entered, or if floodwater reached the equipment, leave it alone. Follow your utility’s advisory. Never rely on the heater’s temperature to disinfect water.'],
      ['Avoid burns and equipment damage', 'Use sealed water first. Only consider drawing from a tank that contains uncontaminated drinking water if officials allow it. Follow the manufacturer’s shutdown, cooling, draining and refill procedure. Never open a hot, pressurized tank or restore heat to an empty one. If unsure, call a professional.'],
    ],
    references: ['finding', 'heat', 'notices'],
  },
  {
    slug: 'drinking-roof-rainwater', group: groups[1],
    title: 'Can I drink rainwater collected from my roof?',
    answer: 'Avoid drinking roof runoff unless it has been properly tested and treated. A screen catches leaves while germs and chemicals can pass through.',
    sections: [
      ['Follow the first drop', 'Rain hits roofing, bird droppings, gutters and a downspout before it reaches your barrel. A long dry spell can leave more debris for the next storm to wash in. Roof and plumbing materials can also contribute metals.'],
      ['Give the barrel a separate job', 'Use collected rain for ornamental plants if local rules allow. Keep it separate from drinking water plumbing. For cooking, brushing teeth, washing produce and filling pet bowls, use potable water.'],
      ['Ask what needs treating', 'If a cistern supplies your home, ask your health department which germs and chemicals to test for and which treatments address the results. A first-flush diverter can redirect the dirtiest initial runoff. It cannot certify the remaining water as drinkable. Boiling won’t remove toxic metals.'],
    ],
    references: ['rain', 'treatment'],
  },
  {
    slug: 'drinking-melted-snow', group: groups[1],
    title: 'Can I drink melted snow during a winter outage?',
    answer: 'Use stored drinking water first. The CDC considers melted snow an emergency option when no other water is available. Melting alone leaves germs alive.',
    sections: [
      ['Rule out chemical exposure', 'Avoid plowed snow, road edges and areas exposed to deicing salts, fuel, runoff or animal waste. White snow can still be contaminated. If chemical contamination is possible, seek an emergency drinking water distribution point.'],
      ['Melt first, then start the timer', 'If no other source is available and chemicals aren’t suspected, melt the snow in a clean pot. Bring clear water to a rolling boil for one full minute, or three minutes above 6,500 feet. Let it cool, then store it in a clean, sanitized container with a tight lid. Boiling cannot remove harmful chemicals.'],
      ['Think through a blackout', 'If your stove needs electricity, snow outside may be useless. Never bring a grill or outdoor camp stove inside. Keep sealed water where it won’t freeze and write down where your town announces emergency water pickups.'],
    ],
    references: ['snow', 'treatment', 'finding'],
  },
  {
    slug: 'can-you-desalinate-seawater', group: groups[1],
    title: 'Can I turn seawater into drinking water?',
    answer: 'Desalination can remove salt. Drinking ocean water can worsen dehydration, and boiling a pot of seawater leaves the salt behind in the pot.',
    sections: [
      ['Where does the salt go?', 'As water evaporates, the liquid left in the pot gets saltier. Distillation collects and cools the vapor separately. That distinction matters if someone tells you to “just boil it.” Other chemical contaminants can pose separate problems.'],
      ['Check the equipment rating', 'A filter sold for hiking in freshwater may remove some germs and still pass dissolved salt. Even if the label says reverse osmosis, look for an explicit seawater rating. Check how much fresh water the system delivers in a day and how it will be powered.'],
      ['Build a coastal backup plan', 'For four people, compare the daily output with a minimum of four gallons a day before adding pets or extra needs. Keep bottled water on hand for outages and evacuation. Never count storm surge or coastal floodwater as a drinking source.'],
    ],
    references: ['salt', 'desalination', 'storage', 'finding'],
  },
  {
    slug: 'survival-water-filter-limits', group: groups[2],
    title: 'Which survival water filters actually work?',
    answer: 'Match the filter to the hazard. A filter that removes parasites can still let bacteria or viruses through. Start with the exact model’s test results.',
    sections: [
      ['Read past the big number on the box', '“Removes 99.9%” is missing a word. Of what? Find the performance sheet and look for separate claims for parasites, bacteria and viruses. Check how many gallons the cartridge treats and whether the claim applies to your source water.'],
      ['Compare two labels', 'The CDC lists a 1-micron absolute filter as an option for parasites. At 0.3 micron absolute or smaller, a microfilter can also remove bacteria. Neither rating alone assures virus removal. Check for the word “absolute” before using these thresholds.'],
      ['Know when to put the filter away', 'During a boil advisory, use bottled water or boil tap water as directed even after filtering. If fuel or toxic chemicals are suspected, switch to a verified drinking water source. Never assume a camping filter can make floodwater drinkable.'],
    ],
    references: ['filters', 'notices', 'treatment'],
  },
  {
    slug: 'private-well-power-outage', group: groups[2],
    title: 'Will my private well work without electricity?',
    answer: 'An electric well pump stops when it loses power. You may still have pressure for a short time, even if the system that disinfects your water has stopped.',
    sections: [
      ['Look beyond the pump', 'The pressure tank and plumbing can hold some water. If you rely on ultraviolet disinfection or another powered treatment device, water may still come out of the faucet without passing through working treatment. Use stored drinking water while the system is down.'],
      ['Make a list for your well contractor', 'Write down the pump model, pressure equipment, treatment units and any alarms. Ask what needs backup power, how to verify each device is working again and whether you’ll need testing after pressure loss. Keep the contractor’s number on paper.'],
      ['If the well flooded', 'Stay away from wet electrical equipment. Don’t switch it on or drink the water. Contact your health department and a qualified well professional for inspection, disinfection and testing. Use unopened bottled water until the well is cleared.'],
    ],
    references: ['outage', 'well'],
  },
  {
    slug: 'refrigerator-filter-boil-water-advisory', group: groups[2],
    title: 'Can I use my refrigerator filter during a boil water advisory?',
    answer: 'Skip the water dispenser and automatic ice maker during an advisory. A new refrigerator cartridge doesn’t cancel a boil order.',
    sections: [
      ['Stop the next batch of ice', 'Switch off the ice maker according to the manual and put a note over the dispenser. Discard ice made during the affected period. If you can’t tell which cubes were made when, empty the bin. Tell visitors and anyone who gets up early for work.'],
      ['Set up a water station in the kitchen', 'For a boil order, use commercially bottled water or bring clear tap water to a rolling boil for one minute, or three minutes above 6,500 feet. Boil even filtered tap water. Cool it in a clean, covered container. Use bottled or boiled water for brushing teeth, washing produce, making ice and filling pet bowls.'],
      ['Check the wording again', 'If officials say “do not drink” or “do not use,” boiling is no solution. Switch to bottled water and follow the restrictions. For a do-not-use notice, avoid all tap water contact. Wait for clearance and appliance flushing instructions before restarting.'],
    ],
    references: ['notices', 'flush'],
  },
  {
    slug: 'after-boil-water-advisory', group: groups[2],
    title: 'What should I do after a boil water advisory is lifted?',
    answer: 'Confirm that your address is cleared. Follow your utility’s flushing instructions, then check the appliances and filters connected to your plumbing.',
    sections: [
      ['Find the actual all-clear', 'A repaired pipe or restored water pressure doesn’t end an order. Look for the official notice covering your street and save the instructions. If you live in an apartment building, ask management whether shared lines have been flushed.'],
      ['Trace the water through the house', 'Check cold taps, hot taps, showerheads, outdoor faucets and any water treatment units. Follow local directions for the order and duration of flushing. Ask the manufacturer whether a cartridge needs replacement or a device needs disinfection. Include the refrigerator dispenser.'],
      ['Remember the ice line', 'Discard ice made during the advisory. Massachusetts, for example, also instructs residents to run the automatic ice maker through a 24-hour cycle and discard that batch. Your local notice governs where you live. Restock the bottled water you used before putting the checklist away.'],
    ],
    references: ['flush', 'notices'],
  },
];
