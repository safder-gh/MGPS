import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterModule, NavigationEnd } from '@angular/router';
import { RouteService } from '../../../features/routes/route.service';
import { AuthService } from '../../../core/services/auth.service';
import { Route } from '../../../features/routes/route.model';
import { ToastrService } from 'ngx-toastr';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterModule],
  templateUrl: './side-menu.component.html',
  styleUrl: './side-menu.component.css',
})
export class SideMenuComponent implements OnInit, OnDestroy {

  userName = '';
  menuItems: Route[] = [];
  menuTree: any[] = [];
  private routeChangeSubscription?: Subscription;
  private routerSubscription?: Subscription;
  currentRoute: string = '';
  // draggedRoute: any = null;
  // dragOverParent: any = null;

  constructor(
    private routeService: RouteService,
    private authService: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
   this.userName = this.authService.user?.userFriendlyName ?? '';
    this.loadRoutes();
    this.routeChangeSubscription = this.routeService.routesChangeSubject.subscribe(() => {
      this.loadRoutes();
    });
    
    // Track current route for active menu highlighting
    this.currentRoute = this.router.url;
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
        this.updateActiveMenu();
      });
  }

  ngOnDestroy(): void {
    if (this.routeChangeSubscription) {
      this.routeChangeSubscription.unsubscribe();
    }
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  loadRoutes(): void {
    this.routeService.getByUserId(this.authService.user?.id!).subscribe({
      next: (res) => {
        this.menuItems = res.data;
        this.menuItems.forEach(item => {
          if ((item as any).parent && !item.parentId) {
            item.parentId = (item as any).parent.id;
          }
        });
        this.buildMenuTree();
      },
      error: () => {
        this.toastr.error('Something went wrong.', 'Error');
      }
    });
  }

  buildMenuTree(): void {
    const map = new Map<number, any>();
    this.menuTree = [];

    // First, sort all menu items by orderIndex before building the tree
    const sortedMenuItems = [...this.menuItems].sort((a, b) => {
      const orderA = this.getOrderIndex(a);
      const orderB = this.getOrderIndex(b);
      return orderA - orderB;
    });

    sortedMenuItems.forEach(item => {
      item['children'] = [];
      item['expanded'] = false;
      map.set(item.id!, item);
    });

    sortedMenuItems.forEach(item => {
      if (item.parentId) {
        const parentId = typeof item.parentId === 'string' ? parseInt(item.parentId, 10) : item.parentId;
        const parent = map.get(parentId);
        if (parent) {
          parent.children.push(item);
        } else {
          this.menuTree.push(item);
        }
      } else {
        this.menuTree.push(item);
      }
    });

    // Sort parent menu items by orderIndex (1 = top, 2 = second, etc.)
    this.menuTree.sort((a, b) => {
      const orderA = this.getOrderIndex(a);
      const orderB = this.getOrderIndex(b);
      return orderA - orderB;
    });

    // Sort children within each parent menu by orderIndex
    this.menuTree.forEach(menu => {
      if (menu.children && menu.children.length > 0) {
        menu.children.sort((a: any, b: any) => {
          const orderA = this.getOrderIndex(a);
          const orderB = this.getOrderIndex(b);
          return orderA - orderB;
        });
      }
    });
    
    // Update active menu after building tree
    this.updateActiveMenu();
  }
  
  private getOrderIndex(item: any): number {
    // Try to get orderIndex from various possible property names
    let orderIndex = item.orderIndex ?? item.OrderIndex ?? item.order_index;
    
    // Handle null/undefined
    if (orderIndex === null || orderIndex === undefined) {
      return 999;
    }
    
    // Convert to number if it's a string
    if (typeof orderIndex === 'string') {
      orderIndex = parseInt(orderIndex, 10);
    }
    
    // If orderIndex is NaN or 0, use a high default value
    if (isNaN(orderIndex) || orderIndex === 0) {
      return 999;
    }
    
    return Number(orderIndex);
  }
  
  updateActiveMenu(): void {
    // Reset all expanded states
    this.menuTree.forEach(menu => {
      menu.expanded = false;
    });
    
    // Find and expand parent menus if any child is active
    this.menuTree.forEach(menu => {
      if (menu.children && menu.children.length > 0) {
        const hasActiveChild = menu.children.some((child: any) => {
          return child.path && this.currentRoute.startsWith(child.path);
        });
        if (hasActiveChild) {
          menu.expanded = true;
        }
      }
    });
  }
  
  isChildActive(menu: any): boolean {
    if (!menu.children || menu.children.length === 0) {
      return false;
    }
    return menu.children.some((child: any) => {
      return child.path && this.currentRoute.startsWith(child.path);
    });
  }

  toggle(menu: any): void {
    menu.expanded = !menu.expanded;
  }

  // onDragStart(event: DragEvent, route: any): void {
  //   if (!route.id) return;
  //   this.draggedRoute = route;
  //   if (event.dataTransfer) {
  //     event.dataTransfer.effectAllowed = 'move';
  //     event.dataTransfer.setData('text/plain', route.id.toString());
  //   }
  //   (event.target as HTMLElement).style.opacity = '0.5';
  // }

  // onDragEnd(event: DragEvent): void {
  //   (event.target as HTMLElement).style.opacity = '1';
  //   this.dragOverParent = null;
  // }

  // onDragOver(event: DragEvent, parentRoute: any): void {
  //   if (!this.draggedRoute || !parentRoute || !parentRoute.children) return;
  //   
  //   if (this.draggedRoute.id === parentRoute.id) {
  //     event.preventDefault();
  //     return;
  //   }

  //   if (this.isCircularReference(this.draggedRoute, parentRoute)) {
  //     return;
  //   }

  //   event.preventDefault();
  //   if (event.dataTransfer) {
  //     event.dataTransfer.dropEffect = 'move';
  //   }
  //   this.dragOverParent = parentRoute;
  // }

  // onDragLeave(event: DragEvent): void {
  //   this.dragOverParent = null;
  // }

  // onDrop(event: DragEvent, parentRoute: any): void {
  //   event.preventDefault();
  //   this.dragOverParent = null;

  //   if (!this.draggedRoute || !parentRoute) return;

  //   if (this.draggedRoute.id === parentRoute.id) {
  //     this.toastr.warning('Cannot drop route on itself.', 'Invalid Operation');
  //     return;
  //   }

  //   if (this.isCircularReference(this.draggedRoute, parentRoute)) {
  //     this.toastr.warning('Cannot create circular reference.', 'Invalid Operation');
  //     return;
  //   }

  //   if (this.draggedRoute.parentId === parentRoute.id) {
  //     return;
  //   }

  //   this.updateRouteParent(this.draggedRoute, parentRoute.id);
  // }

  // private isCircularReference(draggedRoute: any, parentRoute: any): boolean {
  //   if (draggedRoute.id === parentRoute.id) return true;
  //   
  //   let current = parentRoute;
  //   while (current && current.parentId) {
  //     if (current.parentId === draggedRoute.id) {
  //       return true;
  //     }
  //     current = this.menuItems.find(item => item.id === current.parentId);
  //     if (!current) break;
  //   }
  //   return false;
  // }

  // private updateRouteParent(route: any, newParentId: number): void {
  //   this.routeService.updateRouteParent(route.id, newParentId).subscribe({
  //     next: (res) => {
  //       if (res.responseStatus === 0) {
  //         this.toastr.error(res.message, 'Error');
  //       } else {
  //         const parentName = this.menuItems.find(p => p.id === newParentId)?.name || 'parent';
  //         this.toastr.success(`${route.name} moved under ${parentName}.`, 'Success');
  //         this.routeService.routesChangeSubject.next(true);
  //       }
  //     },
  //     error: (err) => {
  //       this.toastr.error(err.error?.message || 'Failed to update route parent.', 'Error');
  //     }
  //   });
  // }
}
