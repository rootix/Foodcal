import { Injectable, inject } from '@angular/core';
import { map, switchMap } from 'rxjs/operators';
import { defer, from, Observable } from 'rxjs';
import { SupabaseService } from './supabase.service';
import { Database } from '../../database.types';
import { Dish, DishFormValue } from '../../model';
import { toDateFromApi } from '../utils/date-utils';

type DishWithLastPreparationRow = Database['public']['Views']['dish_with_last_preparation']['Row'];

@Injectable({ providedIn: 'root' })
export class DishApiService {
    private supabaseService = inject(SupabaseService);

    getAllDishes(): Observable<Dish[]> {
        return defer(() =>
            from(this.supabaseService.getClient().from('dish_with_last_preparation').select('*')).pipe(
                map((result) => {
                    if (result.error) {
                        throw result.error;
                    }

                    return result.data.map((d) => this.toDish(d));
                })
            )
        );
    }

    /**
     * Creates a dish. If a soft-deleted dish with the same name exists, it is restored instead of
     * inserted, so that its meal history is kept and the unique constraint on dish.name holds.
     */
    createDish(dish: DishFormValue): Observable<Dish> {
        return this.findDeletedDishByName(dish.name).pipe(
            switchMap((deletedDish) => (deletedDish ? this.reviveDish(deletedDish, dish.url) : this.insertDish(dish)))
        );
    }

    updateDish(dish: DishFormValue & { id: number; deleted?: boolean }): Observable<void> {
        return defer(() =>
            from(
                this.supabaseService
                    .getClient()
                    .from('dish')
                    .update({
                        name: dish.name,
                        url: dish.url,
                        deleted: dish.deleted,
                    })
                    .eq('id', dish.id)
            ).pipe(
                map((result) => {
                    if (result.error) {
                        throw result.error;
                    }
                })
            )
        );
    }

    private findDeletedDishByName(name: string): Observable<{ id: number; url: string | null } | null> {
        return defer(() =>
            from(
                this.supabaseService
                    .getClient()
                    .from('dish')
                    .select('id, url')
                    .eq('name', name)
                    .eq('deleted', true)
                    .limit(1)
                    .maybeSingle()
            ).pipe(
                map((result) => {
                    if (result.error) {
                        throw result.error;
                    }

                    return result.data;
                })
            )
        );
    }

    private insertDish(dish: DishFormValue): Observable<Dish> {
        return defer(() =>
            from(
                this.supabaseService
                    .getClient()
                    .from('dish')
                    .insert({
                        name: dish.name,
                        url: dish.url,
                    })
                    .select()
                    .single()
            ).pipe(
                map((result) => {
                    if (result.error) {
                        throw result.error;
                    }

                    return this.toDish({ ...result.data, last_preparation: null });
                })
            )
        );
    }

    private reviveDish(deletedDish: { id: number; url: string | null }, url: string | null): Observable<Dish> {
        return defer(() =>
            from(
                this.supabaseService
                    .getClient()
                    .from('dish')
                    .update({ url: url ?? deletedDish.url, deleted: false })
                    .eq('id', deletedDish.id)
            )
        ).pipe(
            map((result) => {
                if (result.error) {
                    throw result.error;
                }
            }),
            // Reload through the view, as it provides the last preparation date of the past meals.
            switchMap(() => this.getDish(deletedDish.id))
        );
    }

    private getDish(id: number): Observable<Dish> {
        return defer(() =>
            from(
                this.supabaseService.getClient().from('dish_with_last_preparation').select('*').eq('id', id).single()
            ).pipe(
                map((result) => {
                    if (result.error) {
                        throw result.error;
                    }

                    return this.toDish(result.data);
                })
            )
        );
    }

    private toDish(row: DishWithLastPreparationRow): Dish {
        return <Dish>{
            id: row.id,
            name: row.name,
            url: row.url,
            deleted: row.deleted,
            last_preparation: row.last_preparation ? toDateFromApi(row.last_preparation) : null,
        };
    }
}
