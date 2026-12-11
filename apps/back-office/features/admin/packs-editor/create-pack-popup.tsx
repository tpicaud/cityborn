import * as Ariakit from '@ariakit/react';
import type { Pack } from '@cityborn/api';
import { type PackCreation, usePackCreation } from '@cityborn/client/admin';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function CreatePackDialog({
  onPackCreated,
}: {
  onPackCreated: (pack: Pack) => void;
}) {
  const dialog: Ariakit.DialogStore = Ariakit.useDialogStore();
  const {
    form: {
      register,
      formState: { errors, isSubmitting },
    },
    submit,
  }: PackCreation = usePackCreation({
    onPackCreated: (pack: Pack) => {
      dialog.hide();
      onPackCreated(pack);
    },
  });

  return (
    <div className="w-full">
      <Button variant="primary" onClick={dialog.show}>
        <Plus />
      </Button>

      <Ariakit.Dialog
        store={dialog}
        portal={false}
        backdrop={<div className="fixed bg-black/40 backdrop-blur-sm z-40" />}
        className="fixed z-60 flex flex-col items-center justify-center w-md
                           top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                           bg-background rounded-xl
                           focus:outline-none"
      >
        <div className="h-full w-full p-6">
          <Ariakit.DialogHeading className="text-center font-bold">
            Nouveau pack
          </Ariakit.DialogHeading>

          <form
            onSubmit={submit}
            className="w-full h-full flex flex-col gap-4 mt-4"
          >
            <label htmlFor="name">Nom</label>
            <input
              type="text"
              id="name"
              {...register('name')}
              placeholder="e.g. Sport"
              className="bg-white text-gray-800 rounded-md p-2 w-full"
              required
            />
            {errors.name && (
              <p className="text-red-500 text-sm">{errors.name.message}</p>
            )}

            <label htmlFor="description">Description</label>
            <input
              type="text"
              id="description"
              {...register('description')}
              placeholder="e.g. Tous les meilleurs sportifs du monde"
              className="bg-white text-gray-800 rounded-md p-2 w-full"
            />
            {errors.description && (
              <p className="text-red-500 text-sm">
                {errors.description.message}
              </p>
            )}

            <div className="flex justify-end gap-2 mt-4">
              <Button onClick={() => dialog.hide()} variant="outline">
                Annuler
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="default"
                disabled={isSubmitting}
              >
                Créer
              </Button>
            </div>
          </form>
        </div>
      </Ariakit.Dialog>
    </div>
  );
}
