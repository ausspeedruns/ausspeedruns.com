import Link from "next/link";
import { Card, Text, Title } from "@mantine/core";
import type { Product as ProductType } from "#/payload-types";
import { ClientCarousel } from "#components/ClientCarousel/ClientCarousel.tsx";
import RichText from "#components/RichText/RichText.tsx";
import { Media } from "#components/Media/Media.tsx";
import { AddToCart } from "#components/AddToCart/AddToCart.tsx";
import { formatCents } from "#utilities/formatCents.ts";
import { getProductAvailability, getUnavailableMessage } from "#utilities/productAvailability.ts";

import styles from "./ProductBlock.module.css";

function priceLabel(variants: ProductType["variants"]) {
	const prices = variants.map((variant) => variant.priceInCents);
	if (prices.length === 0) return null;
	const lowest = Math.min(...prices);
	return prices.some((price) => price !== lowest) ? `From ${formatCents(lowest)}` : formatCents(lowest);
}	

interface ProductProps {
	product: ProductType;
	showVariants?: boolean;
	showDescription?: boolean;
}

export function Product(props: ProductProps) {
	const variants = props.showVariants ? props.product.variants : props.product.variants.slice(0, 1);
	const href = props.product.slug ? `/product/${props.product.slug}` : null;

	return (
		<Card key={props.product.id} component="article" withBorder padding="lg" className={styles.card}>
			{!!props.product.images?.length && (
				<div className={styles.media}>
					<ClientCarousel>
						{props.product.images.map((image, index) => (
							<Media
								key={image.id ?? index}
								resource={image.image}
								imgClassName={styles.image}
								size="(max-width: 768px) 100vw, 33vw"
							/>
						))}
					</ClientCarousel>
				</div>
			)}

			<div className={styles.content}>
				<div>
					<Text size="xs" c="dimmed" tt="uppercase" fw={600}>
						{props.product.type === "ticket" ? "Ticket" : "Merch"}
					</Text>
					<Title order={3} size="h4">
						{href ? (
							<Link href={href} className={styles.nameLink}>
								{props.product.name}
							</Link>
						) : (
							props.product.name
						)}
					</Title>
					<Text fw={600} mt={4}>
						{priceLabel(variants)}
					</Text>
				</div>

				{props.showDescription && props.product.description && (
					<RichText data={props.product.description} className={styles.description} enableGutter={false} />
				)}

				<div className={styles.actions}>
					<AddToCart
						product={{
							id: props.product.id,
							name: props.product.name,
							payment: props.product.payment,
							variantPicker: props.product.variantPicker,
						}}
						variants={variants}
						available={getProductAvailability(props.product) === "available"}
						unavailableMessage={getUnavailableMessage(props.product)}
					/>
				</div>
			</div>
		</Card>
	);
}
