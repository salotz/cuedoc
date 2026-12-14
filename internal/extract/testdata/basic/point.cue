// Geometry primitives.
package basic

// A point on a plane.
#Point: {
	// Horizontal position.
	x: int

	// Vertical position.
	y: int
}

// A name that starts with an uppercase letter.
#Name: string & =~"^[A-Z]"

_cuedoc: files: point: examples: {
	// The origin of the coordinate plane.
	origin: #Point & {
		x: 0
		y: 0
	}
	title: #Name & "North"
}
