import { useNavigate } from "react-router-dom"
import { Heart, LogOut, User, Eye, ImageIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { User as UserType } from "@/types"

interface Props {
  user: UserType
  profileImageUrl?: string | null
  initials: string
  onLogout: () => void
}

export default function NavbarUserMenu({ user, profileImageUrl, initials, onLogout }: Props) {
  const navigate = useNavigate()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-10 w-10 rounded-full p-0 overflow-hidden border-2 border-transparent hover:border-primary/20 transition-all focus-visible:ring-0"
        >
          <Avatar className="h-full w-full">
            <AvatarImage src={profileImageUrl ?? ""} alt={user.first_name} className="object-cover" />
            <AvatarFallback className="bg-primary/10 text-primary font-bold">{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64 mt-2 p-1 rounded-xl shadow-xl border-border/60">
        <div className="px-3 py-3 mb-1 bg-muted/30 rounded-lg mx-1 mt-1">
          <p className="font-bold text-sm text-foreground leading-none">
            {user.first_name} {user.last_name}
          </p>
          <p className="text-xs text-muted-foreground truncate mt-1.5 font-medium">
            {user.email}
          </p>
        </div>

        {user.role === "customer" && (
          <>
            <DropdownMenuItem className="rounded-lg cursor-pointer py-2.5" onClick={() => navigate("/profile")}>
              <User className="mr-2 h-4 w-4 text-muted-foreground" />My Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="rounded-lg cursor-pointer py-2.5" onClick={() => navigate("/favorites")}>
              <Heart className="mr-2 h-4 w-4 text-muted-foreground" />Favorites
            </DropdownMenuItem>
          </>
        )}

        {user.role === "professional" && (
          <>
            <DropdownMenuItem className="rounded-lg cursor-pointer py-2.5 font-medium text-primary bg-primary/5" onClick={() => navigate(`/professionals/${user.id}`)}>
              <Eye className="mr-2 h-4 w-4" />View Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="rounded-lg cursor-pointer py-2.5" onClick={() => navigate("/profile/edit")}>
              <User className="mr-2 h-4 w-4 text-muted-foreground" />Edit Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="rounded-lg cursor-pointer py-2.5" onClick={() => navigate("/portfolio")}>
              <ImageIcon className="mr-2 h-4 w-4 text-muted-foreground" />Portfolio
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator className="my-1" />
        <DropdownMenuItem
          onClick={onLogout}
          className="text-red-500 focus:text-red-500 focus:bg-destructive/10 rounded-lg cursor-pointer py-2.5 font-medium"
        >
          <LogOut className="mr-2 h-4 w-4" />Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}