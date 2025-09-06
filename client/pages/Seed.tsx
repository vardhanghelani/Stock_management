import { useState } from "react";
import { useApi } from "@/context/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Database, Trash2 } from "lucide-react";

export default function Seed() {
  const { seedApi } = useApi();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSeed = async () => {
    try {
      setLoading(true);
      setError(null);
      setMessage(null);
      
      const result = await seedApi.seed();
      setMessage(`Database seeded successfully! Created: ${JSON.stringify(result.data, null, 2)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed database');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    try {
      setLoading(true);
      setError(null);
      setMessage(null);
      
      await seedApi.clear();
      setMessage('All data cleared successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear database');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Database Management
        </h1>
        <p className="text-muted-foreground">
          Seed the database with demo data or clear all data
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Seed Database
            </CardTitle>
            <CardDescription>
              Populate the database with demo data including users, categories, suppliers, products, and sample transactions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground">
              <p>This will create:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>3 demo users (admin, manager, cashier)</li>
                <li>5 product categories</li>
                <li>3 suppliers</li>
                <li>8 sample products</li>
                <li>Sample purchases and sales</li>
                <li>Stock adjustments</li>
                <li>Default settings</li>
              </ul>
            </div>
            <Button 
              onClick={handleSeed} 
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Seeding...
                </>
              ) : (
                <>
                  <Database className="h-4 w-4 mr-2" />
                  Seed Database
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Clear Database
            </CardTitle>
            <CardDescription>
              Remove all data from the database. This action cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground">
              <p>This will delete:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>All users</li>
                <li>All categories</li>
                <li>All suppliers</li>
                <li>All products</li>
                <li>All purchases and sales</li>
                <li>All stock adjustments</li>
                <li>All settings</li>
              </ul>
            </div>
            <Button 
              onClick={handleClear} 
              disabled={loading}
              variant="destructive"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear All Data
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {message && (
        <Alert>
          <AlertDescription className="whitespace-pre-wrap">
            {message}
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
