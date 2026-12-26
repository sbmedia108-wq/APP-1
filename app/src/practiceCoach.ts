// What the practice coach says at each moment. Kept apart from the screen so the
// voice recorder can run it for every situation and record each line.
import type { Category, Item, Line, Stage } from "./PracticeKiosk";

export const ORDER_NUMBER = 42;

export function useCoach(
  stage: Stage,
  lines: Line[],
  category: Category,
  askMealFor: Item | null,
  eatIn: boolean | null,
) {
  const hasBurger = lines.some((l) => l.item.id === "cheeseburger");
  const hasTea = lines.some((l) => l.item.id === "tea");
  const extras = lines.filter(
    (l) => l.item.id !== "cheeseburger" && l.item.id !== "tea",
  );

  let text = "";
  let target = "";
  switch (stage) {
    case "attract":
      text =
        "This is a pretend ordering screen, like the ones in takeaways. Nothing here is real, so you can't get it wrong. Touch the screen to start.";
      target = "attract";
      break;
    case "where":
      text =
        "First it asks where you'll eat. Let's say you're taking your food home. Touch “Take away”.";
      target = "takeaway";
      break;
    case "menu":
      if (askMealFor) {
        text = `It's asking if you'd like a meal, with fries and a drink. We only want the ${askMealFor.name.toLowerCase()}, so touch “No thanks”.`;
        target = "no-meal";
      } else if (!hasBurger) {
        text = `${eatIn ? "“Eat in” is fine too. " : ""}Today let's order a cheeseburger and a cup of tea. The burgers are showing. Touch the Cheeseburger.`;
        target = category === "Burgers" ? "item-cheeseburger" : "cat-Burgers";
        if (category !== "Burgers")
          text = "Let's find the cheeseburger. Touch “Burgers” on the left.";
      } else if (!hasTea) {
        text =
          category === "Drinks"
            ? "Now touch “Tea”."
            : "Lovely, the burger is in your order. Look at the bottom of the screen. Now for the tea. Drinks are in a different group, so touch “Drinks” on the left.";
        target = category === "Drinks" ? "item-tea" : "cat-Drinks";
      } else {
        text =
          "You've got everything. Touch the green “Checkout” button at the bottom.";
        target = "checkout";
      }
      break;
    case "review":
      text = extras.length
        ? `There's something extra in your order (${extras.map((l) => l.item.name).join(", ")}). That's fine! You can touch the − button to take it off, or keep it. When you're happy, touch “Pay”.`
        : "This is your order. Always check it. It's all correct, so touch “Pay”.";
      target = extras.length ? "" : "pay";
      break;
    case "payChoice":
      text =
        "You can pay here with your card, or pay a person at the counter. Let's try the card. Touch “Pay here by card”.";
      target = "pay-card";
      break;
    case "card":
      text =
        "Now hold your bank card flat on the card reader, under the screen. Here, just touch the card reader.";
      target = "reader";
      break;
    case "done":
      text = `Well done! You ordered all by yourself. Your order number is ${ORDER_NUMBER}. In a real takeaway, you'd wait for ${ORDER_NUMBER} to appear on the screen above the counter, then collect your food.`;
      break;
    case "counter":
      text = `That's fine too. You'd take your receipt to the counter and pay a person there. Your order number is ${ORDER_NUMBER}.`;
      break;
  }
  return { text, target };
}
