import Link from "next/link";
import { ListTodo } from "lucide-react";

import { ModeToggle } from "./ModeToggle";
import { UserMenu } from "./UserMenu";

const Header = () => {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <ListTodo className="size-5" />
          To-Do
        </Link>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
