import { Component } from '@angular/core';
import { CommonModule, DecimalPipe, NgIf, NgFor } from '@angular/common';
import { NavbarComponent } from '../../components/navbar/navbar';
import { CartItem } from '../../models/cart-item';
import { CartService } from '../../services/cart';  // <-- ajusta al nombre real

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, NgIf, NgFor, DecimalPipe, NavbarComponent],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class CheckoutComponent {
  items: CartItem[] = [];
  paid = false;

  constructor(private cart: CartService) {
    this.cart.items$?.subscribe?.(items => this.items = items) ?? (this.items = this.cart.items ?? []);
  }

  total() { return this.cart.getTotal(); }

  pay() {
    if (!this.items.length) return;

    const xml = this.buildPurchaseXml(this.items);
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    a.href = url;
    a.download = `purchase-${timestamp}.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.paid = true;
    this.cart.clear();
  }

  private buildPurchaseXml(items: CartItem[]): string {
    const total = this.total().toFixed(2);
    const lines = items.map(i =>
`    <item>
      <id>${this.escape(i.product.id)}</id>
      <name>${this.escape(i.product.name)}</name>
      <quantity>${i.quantity}</quantity>
      <price>${i.product.price.toFixed(2)}</price>
      <subtotal>${(i.product.price * i.quantity).toFixed(2)}</subtotal>
    </item>`).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<purchase>
  <date>${new Date().toISOString()}</date>
  <items>
${lines}
  </items>
  <total>${total}</total>
</purchase>`;
  }

  private escape(v: string): string {
    return v.replace(/&/g,'&amp;').replace(/</g,'&lt;')
            .replace(/>/g,'&gt;').replace(/"/g,'&quot;')
            .replace(/'/g,'&apos;');
  }
}
