import ParallaxHomepage from "./ParallaxHomepage";
import { User } from "@supabase/supabase-js";

interface HomepageProps {
  onGetStarted: () => void;
  user?: User | null;
}

const Homepage = ({ onGetStarted, user }: HomepageProps) => {
  return <ParallaxHomepage onGetStarted={onGetStarted} user={user} />;
};

export default Homepage;
