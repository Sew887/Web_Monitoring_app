import { Link } from "react-router";
import { Button } from "../components/ui/Button";
import { Search } from "lucide-react";

export const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Search className="h-16 w-16 text-muted-foreground mb-6" />
      <h1 className="mb-2 text-4xl">404</h1>
      <h2 className="mb-4">Page not found</h2>
      <p className="text-muted-foreground mb-8 max-w-md text-center">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
};
