// The app's only door to data. Screens call `api.getX()` and never import fixtures.
// Backed by the `api` workspace (fixtures now). To switch backend, change the import below;
// the ApiContract annotation makes tsc check the new one has every function with the right types.
import type { ApiContract } from 'shared/api'
import * as backend from 'api'

export const api: ApiContract = backend
