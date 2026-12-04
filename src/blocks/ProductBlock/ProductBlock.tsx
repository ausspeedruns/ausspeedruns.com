import configPromise from "#payload-config";
import { getPayload } from "payload";
import { Title } from "@mantine/core";
import type { Product as ProductType, ProductBlock as ProductBlockProps } from "#/payload-types";

import styles from "./ProductBlock.module.css";
import { getProductAvailability } from "#utilities/productAvailability.ts";
import { Product } from "./Product";

export async function ProductBlock(props: ProductBlockProps) {
	const { title, products, showDescription = true, showVariants = true, showUnavailable = true } = props;

	if (!products?.length) return null;

	const selectedProducts = products.filter(
		(product): product is ProductType => typeof product === "object" && product !== null,
	);

	const selectedProductIds = products
		.filter((product): product is number => typeof product === "string" || typeof product === "number")
		.map((product) => String(product));

	let fetchedProducts: ProductType[] = [];

	if (selectedProductIds.length > 0) {
		const payload = await getPayload({ config: configPromise });
		const result = await payload.find({
			collection: "products",
			depth: 1,
			limit: selectedProductIds.length,
			where: {
				id: {
					in: selectedProductIds,
				},
			},
		});

		fetchedProducts = result.docs as ProductType[];
	}

	const now = new Date();

	const productsToRender = [...selectedProducts, ...fetchedProducts].filter(
		(product) => (showUnavailable ?? true) || getProductAvailability(product, now) === "available",
	);

	if (productsToRender.length === 0) return null;

	return (
		<section className="container">
			{title && (
				<Title order={2} mb="lg" ta="center">
					{title}
				</Title>
			)}
			<div className={styles.grid}>
				{productsToRender.map((product) => (
					<Product
						key={product.id}
						product={product}
						showDescription={showDescription ?? true}
						showVariants={showVariants ?? true}
					/>
				))}
			</div>
		</section>
	);
}
