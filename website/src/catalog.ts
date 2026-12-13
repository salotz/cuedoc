import { parseCatalog, type Catalog } from 'cuedoc'
import catalogJson from '../.generated/catalog.json'

export function loadSiteCatalog(): Catalog {
	return parseCatalog(catalogJson)
}
