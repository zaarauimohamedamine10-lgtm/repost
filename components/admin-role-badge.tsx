import { Badge } from "@/components/ui/badge"
import { getRoleLabel } from "@/lib/admin-auth"

interface AdminRoleBadgeProps {
  role: string
  className?: string
}

export function AdminRoleBadge({ role, className }: AdminRoleBadgeProps) {
  const getBadgeVariant = (role: string) => {
    switch (role) {
      case "super_admin":
        return "destructive"
      case "boss":
        return "default"
      case "admin":
        return "secondary"
      case "support":
        return "outline"
      default:
        return "secondary"
    }
  }

  return (
    <Badge variant={getBadgeVariant(role)} className={className}>
      {getRoleLabel(role)}
    </Badge>
  )
}
