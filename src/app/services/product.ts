import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private xmlUrl = 'assets/products.xml';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get(this.xmlUrl, { responseType: 'text' }).pipe(
      map(xmlString => this.parseProductsXml(xmlString))
    );
  }

  private parseProductsXml(xml: string): Product[] {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xml, 'application/xml');
    const items = Array.from(xmlDoc.getElementsByTagName('product'));
    return items.map(el => ({
      id: el.getAttribute('id') || crypto.randomUUID(),
      name: el.getElementsByTagName('name')[0]?.textContent?.trim() || 'Sin nombre',
      description: el.getElementsByTagName('description')[0]?.textContent?.trim() || '',
      price: Number(el.getElementsByTagName('price')[0]?.textContent) || 0,
      image: el.getElementsByTagName('image')[0]?.textContent?.trim() || ''
    }));
  }
}
