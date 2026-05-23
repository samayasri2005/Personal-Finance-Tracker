import { useState } from "react";
import { User } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Settings,
  CreditCard,
  Wallet,
  Target,
  ArrowLeft,
  MessageSquare,
} from "lucide-react";
import BudgetManagement from "./BudgetManagement";
import SimpleCreditCardManagement from "./SimpleCreditCardManagement";
import IncomeSourceManager from "./IncomeSourceManager";
import SMSSettings from "./SMSSettings";
import { Category, Expense, MoneySource } from "@/types/financial";

interface MoneySettingsProps {
  user: User | null;
  expenses: Expense[];
  categories: Category[];
  moneySources: MoneySource[];
  onAddMoneySource: (
    source: Omit<MoneySource, "id" | "userId" | "createdAt" | "updatedAt">,
  ) => void;
  onUpdateMoneySource: (id: string, source: Partial<MoneySource>) => void;
  onDeleteMoneySource: (id: string) => void;
  onBack?: () => void;
}

const MoneySettings = ({
  user,
  expenses,
  categories,
  moneySources,
  onAddMoneySource,
  onUpdateMoneySource,
  onDeleteMoneySource,
  onBack,
}: MoneySettingsProps) => {
  const [activeTab, setActiveTab] = useState("income-sources");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          )}
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Money Settings
                </h1>
                <p className="text-gray-600">
                  Manage your income sources, budgets, and credit cards
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <CardHeader className="pb-0">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger
                  value="income-sources"
                  className="flex items-center gap-2"
                >
                  <Wallet className="w-4 h-4" />
                  <span className="hidden sm:inline">Income Sources</span>
                  <span className="sm:hidden">Sources</span>
                  <Badge variant="secondary" className="ml-2">
                    {moneySources.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="budgets"
                  className="flex items-center gap-2"
                >
                  <Target className="w-4 h-4" />
                  <span className="hidden sm:inline">Budget Manager</span>
                  <span className="sm:hidden">Budgets</span>
                </TabsTrigger>
                <TabsTrigger
                  value="credit-cards"
                  className="flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span className="hidden sm:inline">Credit Cards</span>
                  <span className="sm:hidden">Cards</span>
                </TabsTrigger>
                <TabsTrigger
                  value="sms-settings"
                  className="flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span className="hidden sm:inline">SMS Integration</span>
                  <span className="sm:hidden">SMS</span>
                </TabsTrigger>
              </TabsList>
            </CardHeader>

            <div className="p-6">
              <TabsContent value="income-sources" className="mt-0">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-800">
                        Income Sources & Money Management
                      </h2>
                      <p className="text-gray-600">
                        Manage your bank accounts, wallets, and credit cards
                      </p>
                    </div>
                  </div>
                  <IncomeSourceManager
                    moneySources={moneySources}
                    expenses={expenses}
                    onAddSource={onAddMoneySource}
                    onUpdateSource={onUpdateMoneySource}
                    onDeleteSource={onDeleteMoneySource}
                  />

                  {/* Credit Cards Section */}
                  <div className="mt-8">
                    <div className="flex items-center gap-2 mb-4">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                      <h3 className="text-lg font-semibold text-gray-800">
                        Credit Cards
                      </h3>
                      <Badge variant="outline" className="text-xs">
                        Not included in income calculations
                      </Badge>
                    </div>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <p className="text-sm text-gray-600 mb-3">
                        Credit cards are managed separately and are not included
                        in your total income calculations. They appear here for
                        easy access and to track spending patterns.
                      </p>
                      <Button
                        variant="outline"
                        onClick={() => setActiveTab("credit-cards")}
                        className="flex items-center gap-2"
                      >
                        <CreditCard className="w-4 h-4" />
                        Manage Credit Cards
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="budgets" className="mt-0">
                <BudgetManagement
                  user={user}
                  expenses={expenses}
                  categories={categories}
                />
              </TabsContent>

              <TabsContent value="credit-cards" className="mt-0">
                <SimpleCreditCardManagement user={user} />
              </TabsContent>

              <TabsContent value="sms-settings" className="mt-0">
                <SMSSettings user={user} />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default MoneySettings;
