import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AddContactForm } from "@/components/AddContactForm";
import { ToastProvider } from "@/components/ui/Toast";
import { beforeEach, describe, expect, it } from "vitest";
import { vi } from "vitest";

const mockOnAdd = vi.fn<() => Promise<void>>();

function renderForm() {
  return render(
    <ToastProvider>
      <AddContactForm onAdd={mockOnAdd} allTags={["client", "vendor", "friend"]} />
    </ToastProvider>
  );
}

beforeEach(() => {
  mockOnAdd.mockReset();
});

describe("AddContactForm", () => {
  it("renders all input fields", () => {
    renderForm();

    expect(screen.getByPlaceholderText("Name *")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Company")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Phone")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Notes")).toBeInTheDocument();
  });

  it("renders the Add button", () => {
    renderForm();
    expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
  });

  it("focuses name input on mount", () => {
    renderForm();
    expect(screen.getByPlaceholderText("Name *")).toHaveFocus();
  });

  it("Add button is disabled when name is empty", () => {
    renderForm();
    expect(screen.getByRole("button", { name: /add/i })).toBeDisabled();
  });

  it("Add button is enabled when name is filled", () => {
    renderForm();
    const nameInput = screen.getByPlaceholderText("Name *");
    fireEvent.change(nameInput, { target: { value: "Alice" } });
    expect(screen.getByRole("button", { name: /add/i })).not.toBeDisabled();
  });

  it("calls onAdd with correct data on submit", async () => {
    mockOnAdd.mockResolvedValue(undefined);
    renderForm();

    fireEvent.change(screen.getByPlaceholderText("Name *"), { target: { value: "Alice" } });
    fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "alice@example.com" } });
    fireEvent.change(screen.getByPlaceholderText("Company"), { target: { value: "Acme" } });
    fireEvent.change(screen.getByPlaceholderText("Phone"), { target: { value: "070-123-4567" } });
    fireEvent.change(screen.getByPlaceholderText("Notes"), { target: { value: "Met at conference" } });

    fireEvent.click(screen.getByRole("button", { name: /add/i }));

    await waitFor(() => {
      expect(mockOnAdd).toHaveBeenCalledTimes(1);
      expect(mockOnAdd).toHaveBeenCalledWith({
        name: "Alice",
        email: "alice@example.com",
        company: "Acme",
        phone: "070-123-4567",
        tags: [],
        notes: "Met at conference",
      });
    });
  });

  it("resets form after successful submit", async () => {
    mockOnAdd.mockResolvedValue(undefined);
    renderForm();

    fireEvent.change(screen.getByPlaceholderText("Name *"), { target: { value: "Bob" } });
    fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "bob@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /add/i }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Name *")).toHaveValue("");
      expect(screen.getByPlaceholderText("Email")).toHaveValue("");
    });
  });

  it("does not submit when name is empty", () => {
    renderForm();

    fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "no-name@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /add/i }));

    expect(mockOnAdd).not.toHaveBeenCalled();
  });

  it("disables Add button while submitting", async () => {
    mockOnAdd.mockReturnValue(new Promise(() => {})); // Never resolves
    renderForm();

    fireEvent.change(screen.getByPlaceholderText("Name *"), { target: { value: "Slow Submit" } });
    fireEvent.click(screen.getByRole("button", { name: /add/i }));

    // Button should show ellipsis
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /^…$/ })).toBeInTheDocument();
    });
  });

  it("adds a tag when pressing Enter in tag input", () => {
    renderForm();

    const tagInput = screen.getByPlaceholderText("Add tags (Enter to add)");
    fireEvent.change(tagInput, { target: { value: "newtag" } });
    fireEvent.keyDown(tagInput, { key: "Enter", code: "Enter" });

    // Tag should appear in tag list
    expect(screen.getByText("newtag")).toBeInTheDocument();
    // Tag input should be cleared
    expect(tagInput).toHaveValue("");
  });

  it("adds a tag when pressing comma in tag input", () => {
    renderForm();

    const tagInput = screen.getByPlaceholderText("Add tags (Enter to add)");
    fireEvent.change(tagInput, { target: { value: "client" } });
    fireEvent.keyDown(tagInput, { key: ",", code: "Comma" });

    expect(screen.getByText("client")).toBeInTheDocument();
  });

  it("removes a tag when clicking its remove button", () => {
    renderForm();

    const tagInput = screen.getByPlaceholderText("Add tags (Enter to add)");
    fireEvent.change(tagInput, { target: { value: "client" } });
    fireEvent.keyDown(tagInput, { key: "Enter", code: "Enter" });

    expect(screen.getByText("client")).toBeInTheDocument();

    const removeBtn = screen.getByRole("button", { name: /remove client/i });
    fireEvent.click(removeBtn);

    expect(screen.queryByText("client")).not.toBeInTheDocument();
  });

  it("prevents duplicate tags", () => {
    renderForm();

    const tagInput = screen.getByPlaceholderText("Add tags (Enter to add)");
    fireEvent.change(tagInput, { target: { value: "client" } });
    fireEvent.keyDown(tagInput, { key: "Enter", code: "Enter" });

    fireEvent.change(tagInput, { target: { value: "client" } });
    fireEvent.keyDown(tagInput, { key: "Enter", code: "Enter" });

    // Should still only have one
    const tags = screen.getAllByText("client");
    expect(tags).toHaveLength(1);
  });
});
