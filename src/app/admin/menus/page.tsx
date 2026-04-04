import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Calendar } from "lucide-react";
import { AddMenuButton, PublishMenuButton, LockMenuButton } from "@/components/admin/menu-actions";
import { ViewMenuButton } from "@/components/admin/menu-view-button";
import type { MenuWindow, MenuWindowStatus } from "@/types/database";

const statusConfig: Record<MenuWindowStatus, { variant: "default" | "success" | "warning" | "secondary" }> = {
  draft: { variant: "secondary" },
  published: { variant: "success" },
  locked: { variant: "warning" },
  archived: { variant: "default" },
};

export default async function MenusPage() {
  const supabase = await createClient();
  const { data: menus } = await supabase
    .from("menu_windows")
    .select("*")
    .order("start_date", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">Menu Management</h1>
          <p className="mt-1 text-sm text-warm-500">Create and manage weekly menu windows</p>
        </div>
        <AddMenuButton />
      </div>

      <div className="space-y-4">
        {!menus?.length ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="mx-auto h-10 w-10 text-warm-300" />
              <p className="mt-3 text-sm text-warm-400">No menu windows created yet</p>
              <AddMenuButton />
            </CardContent>
          </Card>
        ) : (
          menus.map((menu: MenuWindow) => (
            <Card key={menu.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/15 text-brand-500">
                    <Calendar className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-warm-900">{menu.name}</p>
                      <Badge variant={statusConfig[menu.status]?.variant ?? "secondary"}>
                        {menu.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-warm-500">
                      {formatDate(menu.start_date)} &ndash; {formatDate(menu.end_date)}
                    </p>
                    <p className="text-xs text-warm-400">Cutoff: {formatDate(menu.cutoff_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ViewMenuButton menuId={menu.id} menuName={menu.name} />
                  {menu.status === "draft" && (
                    <PublishMenuButton menuId={menu.id} />
                  )}
                  {menu.status === "published" && (
                    <LockMenuButton menuId={menu.id} />
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
