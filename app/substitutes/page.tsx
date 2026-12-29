import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"

const meatSubstitutes = [
  {
    name: "Legumes",
    description: "Beans, peas, and lentils are high-fiber protein sources",
    examples: "Black beans, chickpeas, lentils, split peas",
    uses: "Main courses, replacing ground meat in recipes",
  },
  {
    name: "Tempeh",
    description: "Fermented soybeans with meaty texture and umami flavor",
    examples: "Plain tempeh, seasoned varieties",
    uses: "Curries, chilis, stir-fries, crumbled as ground meat",
  },
  {
    name: "Tofu",
    description: "Made from soybeans, mild taste, absorbs flavors well",
    examples: "Silken, firm, extra-firm tofu",
    uses: "Soft: soups, sauces, desserts. Firm: stir-fries, grilling",
  },
  {
    name: "Seitan",
    description: "Made from wheat gluten, excellent for shaping",
    examples: "Homemade or store-bought seitan",
    uses: "Roasts, strips, chunks for fajitas, stews, stir-fries",
  },
  {
    name: "Portobello Mushrooms",
    description: "Savory flavor, meaty texture",
    examples: "Large portobello caps",
    uses: "Burgers, grilled, marinated, meat layer in dishes",
  },
  {
    name: "Store-bought Alternatives",
    description: "Convenient pre-made options",
    examples: "Veggie burgers, plant-based ground meat, sausages",
    uses: "Direct replacement for beef patties, ground beef, sausages",
  },
]

const eggSubstitutes = [
  {
    substitute: "1/4 cup silken tofu, blended",
    uses: "Baking, binding",
  },
  {
    substitute: "1/2 mashed banana",
    uses: "Sweet baked goods, pancakes",
  },
  {
    substitute: "1/4 cup applesauce or pureed fruit",
    uses: "Moist baked goods, muffins",
  },
  {
    substitute: "1/2 cup nondairy yogurt",
    uses: "Cakes, muffins",
  },
  {
    substitute: "1 tbsp ground flaxseed + 3 tbsp water",
    uses: "Binding, omega-3 boost",
  },
  {
    substitute: "1/4 cup mashed potatoes/sweet potatoes",
    uses: "Dense baked goods",
  },
  {
    substitute: "3 tbsp aquafaba (chickpea water)",
    uses: "Meringues, whipping, binding",
  },
]

const dairySubstitutes = [
  {
    category: "Milk",
    substitutes: "Almond, oat, soy, hazelnut, coconut, rice milk",
    notes: "Choose unsweetened, fortified varieties",
  },
  {
    category: "Cheese",
    substitutes: "Soy, rice, nut-based cheese alternatives, nutritional yeast",
    notes: "Nutritional yeast adds cheesy flavor",
  },
  {
    category: "Parmesan",
    substitutes: "Nutritional yeast + garlic powder + salt + chopped nuts",
    notes: "Blend for authentic flavor",
  },
  {
    category: "Ricotta",
    substitutes: "Firm tofu, drained and crumbled with seasoning",
    notes: "Add herbs and lemon juice",
  },
  {
    category: "Butter",
    substitutes: "Dairy-free butter, applesauce, nut butters, hummus",
    notes: "For baking, use applesauce 1:1 ratio",
  },
  {
    category: "Cream",
    substitutes: "Cashews, coconut cream, silken tofu, nondairy creams",
    notes: "Soak cashews for smooth texture",
  },
  {
    category: "Yogurt",
    substitutes: "Coconut, almond, cashew, oat, soy yogurt",
    notes: "Look for live cultures",
  },
]

const oilAlternatives = [
  {
    use: "Sautéing",
    substitute: "Water or vegetable broth",
    notes: "Use small amounts, add more as needed",
  },
  {
    use: "Baking",
    substitute: "Applesauce or mashed beans (1:1 ratio)",
    notes: "Black beans work well in brownies, white beans in light baked goods",
  },
]

export default function Substitutes() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" className="mb-4">
              ← Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-green-800 mb-2">Plant-Based Substitutes</h1>
          <p className="text-green-600">Healthy alternatives for meat, dairy, eggs, and other animal products</p>
        </div>

        <Tabs defaultValue="meat" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="meat">Meat</TabsTrigger>
            <TabsTrigger value="eggs">Eggs</TabsTrigger>
            <TabsTrigger value="dairy">Dairy</TabsTrigger>
            <TabsTrigger value="oils">Oils & Fats</TabsTrigger>
          </TabsList>

          <TabsContent value="meat" className="space-y-6">
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="text-green-800">Meat Substitutes</CardTitle>
                <CardDescription>
                  Plant-based proteins that provide fiber, vitamins, and minerals without cholesterol
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {meatSubstitutes.map((substitute, index) => (
                <Card key={index} className="border-green-200">
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">{substitute.name}</CardTitle>
                    <CardDescription>{substitute.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-semibold text-sm text-gray-700">Examples:</h4>
                        <p className="text-sm text-gray-600">{substitute.examples}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-gray-700">Best Uses:</h4>
                        <p className="text-sm text-gray-600">{substitute.uses}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="eggs" className="space-y-6">
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="text-green-800">Egg Substitutes</CardTitle>
                <CardDescription>One egg equals any of these plant-based alternatives</CardDescription>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 gap-4">
              {eggSubstitutes.map((substitute, index) => (
                <Card key={index} className="border-green-100">
                  <CardContent className="pt-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-green-800">{substitute.substitute}</h4>
                      <p className="text-sm text-gray-600">Best for: {substitute.uses}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="text-green-800">Baking Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-1 text-green-700">
                  <li>• For binding: Use flax eggs or chia eggs</li>
                  <li>• For moisture: Use applesauce or mashed banana</li>
                  <li>• For leavening: Add 1 tsp baking powder per egg replaced</li>
                  <li>• For richness: Use silken tofu or aquafaba</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dairy" className="space-y-6">
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="text-green-800">Dairy Substitutes</CardTitle>
                <CardDescription>
                  Plant-based alternatives that provide calcium and nutrients without cholesterol
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="space-y-4">
              {dairySubstitutes.map((substitute, index) => (
                <Card key={index} className="border-green-100">
                  <CardContent className="pt-4">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h4 className="font-semibold text-green-800">{substitute.category}</h4>
                      </div>
                      <div>
                        <p className="text-sm text-gray-700">{substitute.substitutes}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 italic">{substitute.notes}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="text-orange-800">Calcium-Rich Plant Foods</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-orange-700 mb-2">
                  Ensure adequate calcium intake with these plant-based sources:
                </p>
                <p className="text-sm text-orange-600">
                  Kale, collard greens, broccoli, bok choy, tahini, almonds, figs, fortified plant milks, calcium-set
                  tofu, white beans, chickpeas
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="oils" className="space-y-6">
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="text-green-800">Oil & Fat Alternatives</CardTitle>
                <CardDescription>Reduce added fats while maintaining flavor and texture</CardDescription>
              </CardHeader>
            </Card>

            <div className="space-y-4">
              {oilAlternatives.map((alternative, index) => (
                <Card key={index} className="border-green-100">
                  <CardContent className="pt-4">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h4 className="font-semibold text-green-800">{alternative.use}</h4>
                      </div>
                      <div>
                        <p className="text-sm text-gray-700">{alternative.substitute}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 italic">{alternative.notes}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-emerald-200 bg-emerald-50">
              <CardHeader>
                <CardTitle className="text-emerald-800">Healthy Fat Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-emerald-800 mb-2">Nuts & Seeds (limit portions)</h4>
                    <p className="text-sm text-emerald-700">Almonds, walnuts, chia seeds, hemp seeds, ground flaxseed</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-emerald-800 mb-2">Whole Food Fats</h4>
                    <p className="text-sm text-emerald-700">Avocados, olives, coconut (small amounts)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Recipe Ideas */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-green-800">Recipe Transformation Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Common Swaps</h3>
                <ul className="text-sm space-y-2 text-gray-600">
                  <li>• Replace ground beef with lentils or crumbled tempeh</li>
                  <li>• Use cashew cream instead of heavy cream</li>
                  <li>• Substitute nutritional yeast for parmesan cheese</li>
                  <li>• Replace butter with applesauce in baking</li>
                  <li>• Use aquafaba for egg whites in meringues</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Flavor Enhancers</h3>
                <ul className="text-sm space-y-2 text-gray-600">
                  <li>• Add umami with mushrooms, soy sauce, or miso</li>
                  <li>• Use herbs and spices generously</li>
                  <li>• Try smoked paprika for smoky flavor</li>
                  <li>• Add acidity with lemon juice or vinegar</li>
                  <li>• Use garlic and onions as flavor bases</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
